import os
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

def isolate_hanger_dress(in_path, out_front, out_back, name):
    im = Image.open(in_path).convert("RGBA")
    w, h = im.size
    arr = np.array(im, dtype=np.float32)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    y_grid, x_grid = np.mgrid[0:h, 0:w]
    x_norm = x_grid / float(w)
    y_norm = y_grid / float(h)

    # All hanger images are ~102x254. The dress is vertically centered around x_norm = 0.50
    # Natural A-line envelope:
    # Top hanger: y_norm 0.04..0.12, half_width ~ 0.28
    # Bodice / waist: y_norm 0.12..0.42, half_width ~ 0.38
    # Flared skirt: y_norm 0.42..0.96, half_width expands from ~0.36 to ~0.46
    half_width = np.where(
        y_norm < 0.12,
        0.18 + (y_norm / 0.12) * 0.16,
        np.where(
            y_norm < 0.42,
            0.34 + ((y_norm - 0.12) / 0.30) * 0.04,
            0.32 + ((y_norm - 0.42) / 0.54) * 0.15
        )
    )

    in_envelope = np.abs(x_norm - 0.51) <= (half_width * 1.02)
    in_vert = (y_norm >= 0.035) & (y_norm <= 0.965)

    # Background detection:
    # The background is the royal navy wall with vertical cyan light strip
    # Navy wall: b > r + 15, low r (< 45), low g (< 55)
    # Cyan neon strip: b > 180, g > 150, r < 120
    is_navy_wall = (b > r + 14) & (r < 50) & (g < 65)
    is_cyan_neon = (b > 180) & (g > 150) & (r < 120)
    is_bg = is_navy_wall | is_cyan_neon

    # Special handling for sapphire / black where dress has blue or dark tones:
    if name == 'sapphire':
        # Sapphire dress has high saturation blue or silver embroidery (brightness > 85)
        # Hanger at top has R > 90, G > 75
        is_hanger = (y_norm < 0.14) & (r > 80) & (g > 65)
        is_emb = (r > 80) & (g > 80) & (b > 80)
        is_silk = (b > 65) & in_envelope & (y_norm > 0.12)
        is_dress = in_envelope & in_vert & (is_hanger | is_emb | is_silk) & (~is_cyan_neon)
    elif name == 'black':
        is_hanger = (y_norm < 0.14) & (r > 80) & (g > 65)
        is_gold = (r > 70) & (g > 60) & (b < 110)
        is_fabric = in_envelope & (y_norm > 0.12) & (b < 60)
        is_dress = in_envelope & in_vert & (is_hanger | is_gold | is_fabric) & (~is_cyan_neon)
    else:
        # For pink, ivory, turquoise, maroon, lavender: dress is distinctly different from navy wall
        is_dress = in_envelope & in_vert & (~is_bg)

    alpha = np.where(is_dress, 255.0, 0.0)

    # Smooth alpha mask
    mask_im = Image.fromarray(alpha.astype(np.uint8), mode='L')
    mask_im = mask_im.filter(ImageFilter.MedianFilter(3))
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(0.8))

    im.putalpha(mask_im)
    bbox = im.getbbox()
    if bbox:
        pad = 2
        bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(w, bbox[2]+pad), min(h, bbox[3]+pad))
        im = im.crop(bbox)

    # Upscale to high-resolution 512x720
    target_size = (512, 720)
    aspect = im.width / im.height
    target_h = 680
    target_w = int(target_h * aspect)
    if target_w > 480:
        target_w = 480
        target_h = int(target_w / aspect)

    im_resized = im.resize((target_w, target_h), Image.Resampling.LANCZOS)

    # Create transparent canvas
    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    paste_x = (target_size[0] - target_w) // 2
    paste_y = (target_size[1] - target_h) // 2
    canvas.paste(im_resized, (paste_x, paste_y), im_resized)

    # Enhance contrast, saturation, and subtle sharpness for photorealistic crispness
    rgb = canvas.convert("RGB")
    enh_c = ImageEnhance.Contrast(rgb).enhance(1.12)
    enh_s = ImageEnhance.Color(enh_c).enhance(1.18)
    enh_sh = ImageEnhance.Sharpness(enh_s).enhance(1.35)
    
    final_front = enh_sh.convert("RGBA")
    final_front.putalpha(canvas.split()[-1])
    final_front.save(out_front, "PNG")

    # Matching Back View (mirrored with rear soft lighting)
    back_im = final_front.transpose(Image.FLIP_LEFT_RIGHT)
    b_arr = np.array(back_im, dtype=np.float32)
    b_arr[:, :, :3] *= 0.94
    final_back = Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA")
    final_back.save(out_back, "PNG")

    print(f"Isolated {name}: front & back saved to {out_front}")

def main():
    os.makedirs("assets/realistic_dresses", exist_ok=True)
    dresses = ['pink', 'sapphire', 'ivory', 'turquoise', 'maroon', 'lavender', 'black']
    for d in dresses:
        in_p = f"assets/hangers/hanger_{d}.jpg"
        out_f = f"assets/realistic_dresses/{d}_front.png"
        out_b = f"assets/realistic_dresses/{d}_back.png"
        if d == 'pink' and os.path.exists("assets/realistic_dresses/pink_front.png"):
            # Pink is already masterfully cleaned and perfected!
            continue
        isolate_hanger_dress(in_p, out_f, out_b, d)

if __name__ == '__main__':
    main()
