import os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

def clean_master_pink():
    # Load test_pink.jpg from reference image
    img = Image.open("assets/realistic_dresses/test_pink.jpg").convert("RGBA")
    w, h = img.size
    arr = np.array(img, dtype=np.float32)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]

    y_grid, x_grid = np.mgrid[0:h, 0:w]
    x_norm = x_grid / float(w)
    y_norm = y_grid / float(h)

    # In test_pink.jpg:
    # Dress center is at x_norm = 0.50
    # Top hanger is at y_norm ~ 0.04 to 0.12, width ~ 0.12 to 0.28
    # Bodice is at y_norm ~ 0.12 to 0.40, sleeves span to ~ 0.22 on left and ~ 0.80 on right
    # Flared skirt is at y_norm ~ 0.40 to 0.94, hemline spans from ~ 0.05 to ~ 0.95
    
    # Precise envelope:
    half_width = np.where(
        y_norm < 0.10,
        0.06 + (y_norm / 0.10) * 0.16,
        np.where(
            y_norm < 0.38,
            0.22 + ((y_norm - 0.10) / 0.28) * 0.10, # sleeves
            0.18 + ((y_norm - 0.38) / 0.56) * 0.28  # skirt flare
        )
    )

    in_envelope = np.abs(x_norm - 0.50) <= half_width
    in_vert = (y_norm >= 0.03) & (y_norm <= 0.94)

    # Exclude the background navy wall and adjacent dresses:
    # Navy wall is: b > r + 15 or low brightness navy
    is_navy_wall = (b > r + 10) & (r < 75)
    # Exclude cyan neon or white halo lines if outside dress body:
    is_cyan_glow = (g > 180) & (b > 210) & (r < 150)
    
    # Pink dress fabric: R > 105, R > B + 5
    # Gold embroidery: R > 130, G > 100
    # Hanger at top: R > 120, G > 90, B < 110, y_norm < 0.12
    is_hanger = (y_norm < 0.12) & (r > 100) & (g > 70)
    is_pink_fabric = (r > 95) & ((r > b + 5) | (r > g + 15))
    is_gold_emb = (r > 125) & (g > 95) & (b < 150)

    is_dress = in_envelope & in_vert & (is_hanger | is_pink_fabric | is_gold_emb) & (~is_navy_wall) & (~is_cyan_glow)

    alpha = np.where(is_dress, 255.0, 0.0)
    mask_im = Image.fromarray(alpha.astype(np.uint8), mode='L')
    # Clean edges
    mask_im = mask_im.filter(ImageFilter.MedianFilter(3))
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(0.8))

    img.putalpha(mask_im)
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    # Clean inpaint for the thin white glow ring crossing the dress:
    # The glow ring is a thin curve with high brightness (R,G,B > 220) around y=0.55..0.65
    arr_clean = np.array(img, dtype=np.float32)
    ring_mask = (arr_clean[:, :, 0] > 215) & (arr_clean[:, :, 1] > 225) & (arr_clean[:, :, 2] > 230) & (arr_clean[:, :, 3] > 100)
    
    # Replace ring pixels with local fabric color
    for c in range(3):
        channel = arr_clean[:, :, c]
        # Soft blend with neighbor
        blend = (np.roll(channel, 3, axis=0) + np.roll(channel, -3, axis=0)) * 0.5
        arr_clean[:, :, c] = np.where(ring_mask, blend, channel)

    img_clean = Image.fromarray(arr_clean.astype(np.uint8), "RGBA")
    
    # Fit into 512x720 canvas
    target_size = (512, 720)
    aspect = img_clean.width / img_clean.height
    new_h = 680
    new_w = int(new_h * aspect)
    img_resized = img_clean.resize((new_w, new_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    paste_x = (target_size[0] - new_w) // 2
    paste_y = (target_size[1] - new_h) // 2
    canvas.paste(img_resized, (paste_x, paste_y), img_resized)

    # Enhance contrast and rich satin sheen
    rgb = canvas.convert("RGB")
    enh_c = ImageEnhance.Contrast(rgb).enhance(1.10)
    enh_s = ImageEnhance.Color(enh_c).enhance(1.15)
    canvas_fin = enh_s.convert("RGBA")
    canvas_fin.putalpha(canvas.split()[-1])

    canvas_fin.save("assets/realistic_dresses/pink_front.png", "PNG")
    print("Clean master pink saved.")
    return canvas_fin

if __name__ == '__main__':
    clean_master_pink()
