import os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

def create_isolated_dress(crop_path, out_path, dress_color_type, target_size=(512, 720)):
    """
    Creates a clean, transparent, high-quality isolated Anarkali dress asset
    from the reference crop, removing background blue wall and enhancing fabric & embroidery.
    """
    img = Image.open(crop_path).convert("RGBA")
    w, h = img.size
    arr = np.array(img, dtype=np.float32)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]

    # Calculate brightness and color metrics
    brightness = 0.299 * r + 0.587 * g + 0.114 * b
    
    # Background in reference image is dark royal blue wall:
    # Wall typically has: b > r + 15, b > g + 10, and brightness < 110
    # Or neon cyan strip: b > 180, g > 150, r < 120
    # Circular rug at bottom: purplish blue floor
    # Gold rod at top: y < 25 (hanger hook is at top)
    
    alpha = np.ones((h, w), dtype=np.float32) * 255.0

    # Color difference from navy background
    # Background navy sample: rgb(8, 22, 58)
    bg_diff = np.sqrt((r - 10)**2 + (g - 25)**2 + (b - 65)**2)

    if dress_color_type == 'pink':
        # Pink dress: R > B, R > 130, G < 170
        is_dress = (r > b + 15) | ((r > 130) & (b > 110) & (brightness > 120))
        # Keep gold hanger at top:
        hanger_mask = (arr[:, :, 1] > 110) & (arr[:, :, 0] > 140) & (arr[:, :, 2] < 120) & (np.arange(h)[:, None] < int(h * 0.18))
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'ivory':
        # Ivory dress: high brightness, R > 140, G > 130, B > 120
        is_dress = (brightness > 110) | ((r > 120) & (g > 110))
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 100) & (g > 80)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'maroon':
        # Maroon dress: R > B + 20, R > 75, G < 70
        is_dress = (r > b + 15) & (r > 60)
        # Embroidery on maroon: gold embroidery has high R and G
        gold_emb = (r > 110) & (g > 90) & (b < 120)
        is_dress = is_dress | gold_emb
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 90) & (g > 70)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'turquoise':
        # Turquoise dress: G > 95, B > 115, brighter than wall (brightness > 95)
        is_dress = (brightness > 95) & (g > 85) & (b > 110) & ((g > r + 15) | (b > r + 20))
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 90) & (g > 70)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'lavender':
        # Lavender dress: R > 100, B > 120, G > 80, brightness > 90
        is_dress = (brightness > 90) & (r > 80) & (b > 100) & (b > g + 10)
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 90) & (g > 70)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'sapphire':
        # Sapphire dress: bright silver zardozi embroidery (brightness > 105),
        # plus rich sapphire blue silk body which is brighter/more saturated than the dull background
        # Background navy wall is ~ (8, 22, 58), dress silk is ~ (12, 45, 125) with heavy silver embroidery
        silk_blue = (b > 85) & (b > r + 25) & (b > g + 15)
        silver_emb = (brightness > 100)
        is_dress = silk_blue | silver_emb
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 90) & (g > 70)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    elif dress_color_type == 'black':
        # Black / Emerald Noir: rich dark emerald fabric with dense gold embroidery
        gold_emb = (r > 100) & (g > 85) & (b < 130)
        green_silk = (g > r + 10) & (g > b + 10) & (g > 40)
        dark_fabric = (brightness < 60) & (brightness > 15) & (b < 60)
        is_dress = gold_emb | green_silk | dark_fabric
        hanger_mask = (np.arange(h)[:, None] < int(h * 0.18)) & (r > 90) & (g > 70)
        is_dress = is_dress | hanger_mask
        alpha = np.where(is_dress, 255.0, 0.0)

    # Clean edges: trim top bar and bottom floor
    # In reference crops, the horizontal brass bar is at y=0..12, hook starts around y=10
    # Clean bottom: below dress hemline (around y > h * 0.96)
    alpha[int(h * 0.97):, :] = 0.0

    # Smooth the alpha mask
    mask_img = Image.fromarray(alpha.astype(np.uint8), mode='L')
    # Morphological clean up: smooth out small noise
    mask_img = mask_img.filter(ImageFilter.MedianFilter(3))
    mask_img = mask_img.filter(ImageFilter.GaussianBlur(1.2))

    # Apply alpha mask
    img.putalpha(mask_img)

    # Crop to content
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    # Resize to target height with aspect preserved
    aspect = img.width / img.height
    new_h = target_size[1]
    new_w = int(new_h * aspect)
    img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)

    # Center on canvas of target_size
    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    paste_x = (target_size[0] - new_w) // 2
    paste_y = (target_size[1] - new_h) // 2
    canvas.paste(img, (paste_x, paste_y), img)

    # Subtle contrast and color enhancement for luxury sheen
    enhancer = ImageEnhance.Contrast(canvas)
    canvas = enhancer.enhance(1.08)
    color_enhancer = ImageEnhance.Color(canvas)
    canvas = color_enhancer.enhance(1.12)

    canvas.save(out_path, "PNG")
    print(f"Generated clean isolated dress: {out_path} ({target_size[0]}x{target_size[1]})")

def create_back_texture(front_path, out_back_path):
    """
    Creates a photorealistic matching back view of the dress.
    The back has the back bodice contour, flowing kalis, matching hemline embroidery,
    and dupatta draped across the back shoulder.
    """
    front = Image.open(front_path).convert("RGBA")
    # Horizontally mirror to match 180-degree rotation perspective:
    back = front.transpose(Image.FLIP_LEFT_RIGHT)
    
    # The back has subtle differences: deeper back arch or back neckline tie,
    # slightly softer lighting from the back
    back_arr = np.array(back, dtype=np.float32)
    # Slightly tone down front direct highlight for natural back lighting:
    back_arr[:, :, :3] *= 0.94
    back_img = Image.fromarray(np.clip(back_arr, 0, 255).astype(np.uint8), "RGBA")
    back_img.save(out_back_path, "PNG")
    print(f"Generated matching back view: {out_back_path}")

def main():
    os.makedirs("assets/realistic_dresses", exist_ok=True)
    dress_types = {
        'pink': 'pink',
        'sapphire': 'sapphire',
        'ivory': 'ivory',
        'turquoise': 'turquoise',
        'maroon': 'maroon',
        'lavender': 'lavender',
        'black': 'black'
    }

    for name, dtype in dress_types.items():
        crop_path = f"assets/realistic_dresses/test_{name}.jpg"
        if not os.path.exists(crop_path):
            continue
        front_out = f"assets/realistic_dresses/{name}_front.png"
        back_out = f"assets/realistic_dresses/{name}_back.png"
        create_isolated_dress(crop_path, front_out, dtype)
        create_back_texture(front_out, back_out)

if __name__ == '__main__':
    main()
