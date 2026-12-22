import numpy as np
from PIL import Image, ImageFilter

def create_clean_room():
    im = Image.open("assets/virtual_wardrobe_room.jpg").convert("RGB")
    w, h = im.size
    print(f"Room size: {w}x{h}")
    arr = np.array(im, dtype=np.float32)

    # In assets/virtual_wardrobe_room.jpg:
    # Wall horizontal gold rail is at y = 110..122 across the entire width.
    # Center pink dress is from x = 405 to x = 620, y = 120 to y = 410.
    # Pedestal is at y = 390..445, centered at x = 512.
    # Notice: x in [410..615] is the dress.
    # Notice the blue wall panels:
    # Each panel is vertical, separated by subtle moulding.
    # The area behind the pink dress is simply the blue wall with vertical moulding!
    # We can seamlessly reconstruct the wall behind the dress:
    # Slices from adjacent empty wall sections:
    # Look at the clean wall between turquoise and pink (x=410..435) or between maroon and lavender.
    # Let's inspect the wall texture and create a clean backdrop:

    # Make a copy
    clean_arr = np.copy(arr)

    # The gold rail across y=110..122:
    # Sample the clean gold rail from x=350..370 (clean rail) and extend across x=400..625
    rail_sample = arr[110:124, 350:370, :] # 14 x 20 x 3
    for x in range(380, 640, 20):
        end_x = min(x + 20, 640)
        chunk_w = end_x - x
        clean_arr[110:124, x:end_x, :] = rail_sample[:, :chunk_w, :]

    # Blue wall behind dress (y=124 to y=380, x=415 to x=610):
    # The wall is deep royal blue with vertical panel texture.
    # Sample clean wall from x=330..360 (y=124..380) and x=650..680:
    wall_left = arr[124:385, 345:365, :] # 261 x 20 x 3
    wall_right = arr[124:385, 655:675, :] # 261 x 20 x 3
    
    # Fill center wall with smooth blend
    for x in range(410, 615):
        t = (x - 410) / (615 - 410) # 0 to 1
        blend_col = wall_left[:, 10, :] * (1.0 - t) + wall_right[:, 10, :] * t
        # Add subtle vertical shadow variation
        clean_arr[124:385, x, :] = blend_col

    # Clean circular pedestal top (y=385 to y=420, x=420 to x=605):
    # Pedestal is dark bronze/black disc with gold glowing rim
    # Sample clean pedestal edge from x=375..400 and x=620..645
    ped_left = arr[385:420, 375:400, :]
    ped_right = arr[385:420, 620:645, :]
    for x in range(410, 615):
        t = (x - 410) / (615 - 410)
        clean_arr[385:420, x, :] = np.array([6, 16, 38], dtype=np.float32) # dark pedestal disc

    # Smooth the transitions
    clean_im = Image.fromarray(np.clip(clean_arr, 0, 255).astype(np.uint8), "RGB")
    
    # Apply soft box blur only on the inpainted center region to eliminate seam edges
    mask = Image.new("L", (w, h), 0)
    from PIL import ImageDraw
    draw = ImageDraw.Draw(mask)
    draw.rectangle([405, 125, 615, 415], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(8))

    blurred = clean_im.filter(ImageFilter.GaussianBlur(2))
    final_clean = Image.composite(blurred, clean_im, mask)

    out_path = "assets/virtual_wardrobe_room_clean.jpg"
    final_clean.save(out_path, "JPEG", quality=95)
    print(f"Clean room saved: {out_path}")

if __name__ == '__main__':
    create_clean_room()
