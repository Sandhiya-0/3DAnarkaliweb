import numpy as np
from PIL import Image, ImageFilter

def perfect_master_pink():
    # Load original test_pink
    im = Image.open("assets/realistic_dresses/test_pink.jpg").convert("RGBA")
    w, h = im.size
    arr = np.array(im, dtype=np.float32)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    y_grid, x_grid = np.mgrid[0:h, 0:w]
    x_norm = x_grid / float(w)
    y_norm = y_grid / float(h)

    # In test_pink.jpg:
    # Remove the thin glowing ring that crosses the lower bodice and skirt:
    # The glowing ring is thin, high brightness (R,G,B all > 210, or high saturation cyan/white)
    # in y_norm from 0.45 to 0.70
    ring_pixels = (y_norm >= 0.45) & (y_norm <= 0.70) & (r > 200) & (g > 205) & (b > 215)
    
    # Inpaint the ring pixels by vertical linear interpolation from 4 pixels above and 4 pixels below:
    for c in range(3):
        channel = arr[:, :, c]
        above = np.roll(channel, 5, axis=0)
        below = np.roll(channel, -5, axis=0)
        infill = (above + below) * 0.5
        arr[:, :, c] = np.where(ring_pixels, infill, channel)

    # Now define silhouette
    half_width = np.where(
        y_norm < 0.10,
        0.06 + (y_norm / 0.10) * 0.16,
        np.where(
            y_norm < 0.38,
            0.22 + ((y_norm - 0.10) / 0.28) * 0.10,
            0.18 + ((y_norm - 0.38) / 0.56) * 0.28
        )
    )

    in_envelope = np.abs(x_norm - 0.50) <= half_width
    in_vert = (y_norm >= 0.035) & (y_norm <= 0.945)

    is_navy_wall = (b > r + 10) & (r < 75)
    is_cyan_glow = (g > 180) & (b > 210) & (r < 150) & (~in_envelope)

    is_hanger = (y_norm < 0.12) & (r > 100) & (g > 70)
    is_pink_fabric = (r > 95) & ((r > b + 5) | (r > g + 15))
    is_gold_emb = (r > 125) & (g > 95) & (b < 150)

    is_dress = in_envelope & in_vert & (is_hanger | is_pink_fabric | is_gold_emb) & (~is_navy_wall) & (~is_cyan_glow)

    alpha = np.where(is_dress, 255.0, 0.0)
    mask_im = Image.fromarray(alpha.astype(np.uint8), mode='L')
    mask_im = mask_im.filter(ImageFilter.MedianFilter(3))
    mask_im = mask_im.filter(ImageFilter.GaussianBlur(0.8))

    im.putalpha(mask_im)
    bbox = im.getbbox()
    if bbox:
        pad = 2
        bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(w, bbox[2]+pad), min(h, bbox[3]+pad))
        im = im.crop(bbox)

    target_size = (512, 720)
    aspect = im.width / im.height
    new_h = 680
    new_w = int(new_h * aspect)
    im_resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    paste_x = (target_size[0] - new_w) // 2
    paste_y = (target_size[1] - new_h) // 2
    canvas.paste(im_resized, (paste_x, paste_y), im_resized)

    # Save pristine pink master
    canvas.save("assets/realistic_dresses/pink_front.png", "PNG")
    back = canvas.transpose(Image.FLIP_LEFT_RIGHT)
    b_arr = np.array(back, dtype=np.float32)
    b_arr[:, :, :3] *= 0.94
    Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save("assets/realistic_dresses/pink_back.png", "PNG")
    print("Perfect master pink saved.")
    return canvas

def blend_dress(base_im, target_fabric_rgb, target_emb_rgb, is_light=False, noir=False, deep_blue=False):
    arr = np.array(base_im, dtype=np.float32)
    h, w = arr.shape[:2]

    alpha = arr[:, :, 3]
    dress_mask = alpha > 25
    y_grid, x_grid = np.mgrid[0:h, 0:w]

    # Only top hanger hook bar stays wood: y < 50
    hanger_mask = (y_grid < 48) & (x_grid > 195) & (x_grid < 315) & (arr[:, :, 0] > 130) & (arr[:, :, 1] > 95) & dress_mask
    fabric_mask = dress_mask & (~hanger_mask)

    lum = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]) / 255.0
    emb_weight = np.clip((lum - 0.50) / 0.30, 0, 1)

    tf_r, tf_g, tf_b = target_fabric_rgb
    te_r, te_g, te_b = target_emb_rgb

    out_arr = np.copy(arr)

    if deep_blue:
        # Deep royal sapphire blue silk with sterling silver bullion zardozi
        fabric_r = tf_r * (0.35 + 0.75 * lum)
        fabric_g = tf_g * (0.35 + 0.75 * lum)
        fabric_b = tf_b * (0.35 + 0.75 * lum)
        emb_r = te_r * (0.60 + 0.55 * lum)
        emb_g = te_g * (0.60 + 0.55 * lum)
        emb_b = te_b * (0.60 + 0.55 * lum)
    elif noir:
        fabric_r = tf_r * (0.30 + 0.85 * lum)
        fabric_g = tf_g * (0.30 + 0.85 * lum)
        fabric_b = tf_b * (0.30 + 0.85 * lum)
        emb_r = te_r * (0.45 + 0.75 * lum)
        emb_g = te_g * (0.45 + 0.75 * lum)
        emb_b = te_b * (0.45 + 0.75 * lum)
    elif is_light:
        fabric_r = tf_r * (0.78 + 0.25 * lum)
        fabric_g = tf_g * (0.78 + 0.25 * lum)
        fabric_b = tf_b * (0.78 + 0.25 * lum)
        emb_r = te_r * (0.68 + 0.38 * lum)
        emb_g = te_g * (0.68 + 0.38 * lum)
        emb_b = te_b * (0.68 + 0.38 * lum)
    else:
        fabric_r = tf_r * (0.42 + 0.78 * lum)
        fabric_g = tf_g * (0.42 + 0.78 * lum)
        fabric_b = tf_b * (0.42 + 0.78 * lum)
        emb_r = te_r * (0.50 + 0.70 * lum)
        emb_g = te_g * (0.50 + 0.70 * lum)
        emb_b = te_b * (0.50 + 0.70 * lum)

    final_r = fabric_r * (1.0 - emb_weight) + emb_r * emb_weight
    final_g = fabric_g * (1.0 - emb_weight) + emb_g * emb_weight
    final_b = fabric_b * (1.0 - emb_weight) + emb_b * emb_weight

    out_arr[fabric_mask, 0] = final_r[fabric_mask]
    out_arr[fabric_mask, 1] = final_g[fabric_mask]
    out_arr[fabric_mask, 2] = final_b[fabric_mask]

    return Image.fromarray(np.clip(out_arr, 0, 255).astype(np.uint8), "RGBA")

def main():
    base = perfect_master_pink()

    specs = {
        'sapphire': {
            'fabric': (10, 42, 138),     # Authentic Royal Sapphire Silk
            'emb': (230, 240, 255),      # Gleaming Sterling Silver Bullion
            'light': False,
            'noir': False,
            'deep_blue': True
        },
        'ivory': {
            'fabric': (248, 242, 234),   # Pearl Ivory Silk
            'emb': (222, 184, 116),      # Antique Gold & Mukaish Pearls
            'light': True,
            'noir': False,
            'deep_blue': False
        },
        'turquoise': {
            'fabric': (42, 165, 224),    # Luminous Sky Turquoise Chanderi
            'emb': (230, 240, 252),      # Silver Gota Patti
            'light': False,
            'noir': False,
            'deep_blue': False
        },
        'maroon': {
            'fabric': (122, 12, 38),     # Crimson Wine Royal Velvet
            'emb': (240, 198, 114),      # Antique Gold Bullion Zardozi
            'light': False,
            'noir': False,
            'deep_blue': False
        },
        'lavender': {
            'fabric': (160, 120, 195),   # Kashmiri Lilac Lavender
            'emb': (236, 242, 254),      # Kashmiri Silver Resham
            'light': False,
            'noir': False,
            'deep_blue': False
        },
        'black': {
            'fabric': (18, 22, 32),      # Imperial Midnight Noir
            'emb': (240, 198, 115),      # Beaten Antique Gold Jharokhas
            'light': False,
            'noir': True,
            'deep_blue': False
        }
    }

    for name, s in specs.items():
        front = blend_dress(base, s['fabric'], s['emb'], is_light=s['light'], noir=s['noir'], deep_blue=s.get('deep_blue', False))
        front_p = f"assets/realistic_dresses/{name}_front.png"
        back_p = f"assets/realistic_dresses/{name}_back.png"
        front.save(front_p, "PNG")

        back = front.transpose(Image.FLIP_LEFT_RIGHT)
        b_arr = np.array(back, dtype=np.float32)
        b_arr[:, :, :3] *= 0.94
        Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save(back_p, "PNG")
        print(f"Generated bespoke {name}")

if __name__ == '__main__':
    main()
