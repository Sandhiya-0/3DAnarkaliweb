import os
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageEnhance

def segment_dress_precise(crop_path, out_path, dress_type, target_size=(640, 800)):
    img = Image.open(crop_path).convert("RGBA")
    w, h = img.size
    arr = np.array(img, dtype=np.float32)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]

    # Normalize coordinates
    y_grid, x_grid = np.mgrid[0:h, 0:w]
    x_norm = x_grid / float(w)
    y_norm = y_grid / float(h)

    # 1. Base A-Line Silhouette Envelope
    # At top (y=0..0.15): narrow width around center (hanger)
    # At waist (y=0.35..0.42): fitted width
    # At bottom (y=0.95): wide flare
    center_x = 0.50
    if dress_type == 'pink':
        # Pink dress in test_pink is centered around x=0.50
        # Shoulders/sleeves expand to ~0.20 and ~0.82
        # Skirt expands to ~0.04 and ~0.96
        half_width = np.where(
            y_norm < 0.12,
            0.15 + (y_norm / 0.12) * 0.18, # 0.15 to 0.33
            np.where(
                y_norm < 0.42,
                0.33 + ((y_norm - 0.12) / 0.30) * 0.05, # sleeves width ~0.38
                0.22 + ((y_norm - 0.42) / 0.58) * 0.26  # skirt flare from 0.22 to 0.48
            )
        )
    else:
        # Rack dresses in 105x260 crops
        # Center x is ~ 0.52
        center_x = 0.52
        half_width = np.where(
            y_norm < 0.12,
            0.18 + (y_norm / 0.12) * 0.18,
            np.where(
                y_norm < 0.38,
                0.36 + ((y_norm - 0.12) / 0.26) * 0.04,
                0.24 + ((y_norm - 0.38) / 0.62) * 0.24
            )
        )

    dist_from_center = np.abs(x_norm - center_x)
    in_envelope = dist_from_center <= (half_width * 1.05)

    # Vertical bounds:
    # Top: hanger hook starts at y_norm > 0.03
    # Bottom: hemline ends at y_norm < 0.95
    in_vert = (y_norm >= 0.03) & (y_norm <= 0.95)

    # 2. Color Classification
    # The navy wall background has:
    # Low R (< 35), low G (< 55), high relative B (b > r + 18)
    is_navy_wall = (r < 40) & (g < 65) & (b > r + 15)
    # Cyan neon bar: r < 120, g > 160, b > 210
    is_cyan_neon = (r < 130) & (g > 150) & (b > 200)
    # Bottom purple floor rug: y_norm > 0.92 and b > r + 15 and g < 70
    is_bottom_rug = (y_norm > 0.93) & (b > r + 10)

    is_bg = is_navy_wall | is_cyan_neon | is_bottom_rug

    # Specific dress detection:
    if dress_type == 'pink':
        # Pink: R > 115, R > B + 5, or bright gold embroidery (R > 130, G > 100)
        is_dress_color = (r > 115) | ((r > 90) & (r > b + 10)) | ((r > 120) & (g > 100))
        # Exclude adjacent dresses if outside envelope:
        mask = in_envelope & in_vert & is_dress_color & (~is_bg)
    elif dress_type == 'ivory':
        # Ivory: bright everywhere (R>110, G>100, B>80)
        is_dress_color = (r > 105) & (g > 95) & (b > 75)
        mask = in_envelope & in_vert & is_dress_color & (~is_bg)
    elif dress_type == 'sapphire':
        # Sapphire: within envelope, not navy wall background
        # Dress silk has higher saturation (B > 70) and silver embroidery has R,G,B > 90
        # Hanger at top has R > 100, G > 80
        is_hanger = (y_norm < 0.15) & (r > 80) & (g > 65)
        is_embroidery = (r > 85) & (g > 85) & (b > 85)
        is_silk = (b > 65) & (b > r + 15) & (y_norm > 0.12)
        mask = in_envelope & in_vert & (is_hanger | is_embroidery | is_silk) & (~is_cyan_neon)
    elif dress_type == 'turquoise':
        # Turquoise: bright cyan/sky blue (G > 80, B > 100)
        is_dress_color = (g > 75) & (b > 95) & (brightness_arr := 0.299*r + 0.587*g + 0.114*b > 80)
        mask = in_envelope & in_vert & is_dress_color & (~is_bg)
    elif dress_type == 'maroon':
        # Maroon: R > B + 15, R > 55
        is_dress_color = (r > b + 12) & (r > 50)
        is_gold = (r > 90) & (g > 75) & (b < 110)
        mask = in_envelope & in_vert & (is_dress_color | is_gold) & (~is_bg)
    elif dress_type == 'lavender':
        # Lavender: R > 75, B > 95, brightness > 75
        is_dress_color = (r > 70) & (b > 90) & (r > g + 5)
        mask = in_envelope & in_vert & is_dress_color & (~is_bg)
    elif dress_type == 'black':
        # Black / Emerald: within envelope, not wall
        is_gold = (r > 80) & (g > 70) & (b < 120)
        is_green_silk = (g > 35) & (g > b)
        is_fabric = (y_norm > 0.12) & in_envelope
        mask = in_envelope & in_vert & (is_gold | is_green_silk | is_fabric) & (~is_cyan_neon) & (~is_navy_wall)

    # Convert mask to float 0..255
    alpha = np.where(mask, 255.0, 0.0)

    # Apply morphological cleaning
    mask_im = Image.fromarray(alpha.astype(np.uint8), mode='L')
    mask_im = mask_im.filter(ImageFilter.MedianFilter(3))
    # Gaussian blur for soft natural fabric edge
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(1.0))

    img.putalpha(mask_im)

    # Crop to bounding box
    bbox = img.getbbox()
    if bbox:
        # Expand bbox slightly for smooth edges
        pad = 4
        bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(w, bbox[2]+pad), min(h, bbox[3]+pad))
        img = img.crop(bbox)

    # Resize cleanly to target_size
    aspect = img.width / img.height
    target_h = target_size[1]
    target_w = int(target_h * aspect)
    # Clamp width if needed
    if target_w > target_size[0]:
        target_w = target_size[0]
        target_h = int(target_w / aspect)

    resized = img.resize((target_w, target_h), Image.Resampling.LANCZOS)

    # Create transparent canvas
    out_im = Image.new("RGBA", target_size, (0, 0, 0, 0))
    paste_x = (target_size[0] - target_w) // 2
    paste_y = (target_size[1] - target_h) // 2
    out_im.paste(resized, (paste_x, paste_y), resized)

    # Enhance contrast and saturation for luxury boutique sheen
    rgb_part = out_im.convert("RGB")
    enh_con = ImageEnhance.Contrast(rgb_part).enhance(1.08)
    enh_col = ImageEnhance.Color(enh_con).enhance(1.14)
    enh_sharp = ImageEnhance.Sharpness(enh_col).enhance(1.2)

    final_im = enh_sharp.convert("RGBA")
    final_im.putalpha(out_im.split()[-1])

    final_im.save(out_path, "PNG")
    print(f"Successfully segmented: {out_path} ({target_size[0]}x{target_size[1]})")

def main():
    os.makedirs("assets/realistic_dresses", exist_ok=True)
    dresses = ['pink', 'sapphire', 'ivory', 'turquoise', 'maroon', 'lavender', 'black']
    for d in dresses:
        crop_path = f"assets/realistic_dresses/test_{d}.jpg"
        out_front = f"assets/realistic_dresses/{d}_front.png"
        out_back = f"assets/realistic_dresses/{d}_back.png"
        segment_dress_precise(crop_path, out_front, d, target_size=(512, 720))
        # Generate matching back view (horizontally mirrored + soft rear lighting)
        f_im = Image.open(out_front).convert("RGBA")
        b_im = f_im.transpose(Image.FLIP_LEFT_RIGHT)
        b_arr = np.array(b_im, dtype=np.float32)
        b_arr[:, :, :3] *= 0.95
        b_final = Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA")
        b_final.save(out_back, "PNG")

if __name__ == '__main__':
    main()
