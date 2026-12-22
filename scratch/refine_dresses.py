import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

def refine_all_dresses():
    im = Image.open("assets/realistic_dresses/pink_front.png").convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    h, w = arr.shape[:2]

    rgb = arr[:, :, :3] / 255.0
    alpha = arr[:, :, 3]
    dress_mask = alpha > 25

    y_grid, x_grid = np.mgrid[0:h, 0:w]

    # Precise hanger mask: only the actual wooden hanger bar at top center
    # y < 58 and x between 180 and 330 and near the top bar
    hanger_mask = (y_grid < 55) & (x_grid > 185) & (x_grid < 325) & (arr[:, :, 0] > 140) & (arr[:, :, 1] > 100) & (arr[:, :, 2] < 120) & dress_mask

    # Everything else in dress_mask is fabric & embroidery!
    fabric_mask = dress_mask & (~hanger_mask)

    # RGB to HSV
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    v = maxc
    deltac = maxc - minc
    
    s = np.zeros_like(maxc)
    nonzero_max = maxc > 1e-5
    s[nonzero_max] = deltac[nonzero_max] / maxc[nonzero_max]
    
    h_arr = np.zeros_like(maxc)
    mask_r = (maxc == r) & (deltac > 1e-5)
    mask_g = (maxc == g) & (deltac > 1e-5)
    mask_b = (maxc == b) & (deltac > 1e-5)
    
    h_arr[mask_r] = ((g[mask_r] - b[mask_r]) / deltac[mask_r]) % 6.0
    h_arr[mask_g] = ((b[mask_g] - r[mask_g]) / deltac[mask_g]) + 2.0
    h_arr[mask_b] = ((r[mask_b] - g[mask_b]) / deltac[mask_b]) + 4.0
    h_arr = h_arr / 6.0

    def hsv_to_rgb(H, S, V):
        i = np.floor(H * 6.0).astype(int)
        f = (H * 6.0) - i
        p = V * (1.0 - S)
        q = V * (1.0 - S * f)
        t = V * (1.0 - S * (1.0 - f))
        i = i % 6
        R = np.choose(i, [V, q, p, p, t, V])
        G = np.choose(i, [t, V, V, q, p, p])
        B = np.choose(i, [p, p, t, V, V, q])
        return np.stack([R, G, B], axis=-1)

    # Embroidery mask on base: higher brightness & gold tint
    # Normalized value:
    norm_v = np.clip((v - 0.2) / 0.8, 0, 1)
    is_emb = fabric_mask & (v > 0.58)

    palette = {
        'pink': {
            'h': 342.0 / 360.0,
            's': 0.70,
            'v_scale': 1.0,
            'emb_gold': True,
            'emb_silver': False
        },
        'sapphire': {
            'h': 220.0 / 360.0,
            's': 0.88,
            'v_scale': 0.68, # deep royal sapphire
            'emb_gold': False,
            'emb_silver': True # sterling silver bullion zardozi
        },
        'ivory': {
            'h': 38.0 / 360.0,
            's': 0.16,
            'v_scale': 1.15, # luminous pearl ivory
            'emb_gold': True, # antique gold mukaish
            'emb_silver': False
        },
        'turquoise': {
            'h': 195.0 / 360.0,
            's': 0.72,
            'v_scale': 0.96, # sky turquoise chanderi
            'emb_gold': False,
            'emb_silver': True # silver gota patti
        },
        'maroon': {
            'h': 350.0 / 360.0,
            's': 0.85,
            'v_scale': 0.58, # rich crimson wine velvet
            'emb_gold': True, # antique gold bullion
            'emb_silver': False
        },
        'lavender': {
            'h': 275.0 / 360.0,
            's': 0.55,
            'v_scale': 0.90, # lilac lavender georgette
            'emb_gold': False,
            'emb_silver': True # silver resham
        },
        'black': {
            'h': 220.0 / 360.0,
            's': 0.25,
            'v_scale': 0.28, # imperial midnight noir
            'emb_gold': True, # beaten antique gold
            'emb_silver': False
        }
    }

    for name, cfg in palette.items():
        if name == 'pink':
            # Save original clean pink
            im.save("assets/realistic_dresses/pink_front.png", "PNG")
            back = im.transpose(Image.FLIP_LEFT_RIGHT)
            b_arr = np.array(back, dtype=np.float32)
            b_arr[:, :, :3] *= 0.94
            Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save("assets/realistic_dresses/pink_back.png", "PNG")
            print("Pink saved.")
            continue

        target_h = np.copy(h_arr)
        target_s = np.copy(s)
        target_v = np.copy(v)

        # Base fabric dye:
        target_h[fabric_mask] = cfg['h']
        target_s[fabric_mask] = np.clip(s[fabric_mask] * (cfg['s'] / 0.70), 0, 1)
        target_v[fabric_mask] = np.clip(v[fabric_mask] * cfg['v_scale'], 0, 1)

        # Embroidery treatment:
        if cfg['emb_silver']:
            # Sterling silver bullion: high luminance, low saturation (gleaming silver)
            target_s[is_emb] = 0.12
            target_v[is_emb] = np.clip(v[is_emb] * 1.35 + 0.15, 0, 1)
        elif cfg['emb_gold']:
            # Antique gold bullion: rich warm gold
            target_h[is_emb] = 42.0 / 360.0
            target_s[is_emb] = 0.78
            target_v[is_emb] = np.clip(v[is_emb] * 1.25 + 0.12, 0, 1)

        new_rgb = hsv_to_rgb(target_h, target_s, target_v) * 255.0

        out_arr = np.copy(arr)
        out_arr[fabric_mask, :3] = new_rgb[fabric_mask]

        out_im = Image.fromarray(np.clip(out_arr, 0, 255).astype(np.uint8), "RGBA")
        front_p = f"assets/realistic_dresses/{name}_front.png"
        back_p = f"assets/realistic_dresses/{name}_back.png"
        out_im.save(front_p, "PNG")

        # Back view
        back_im = out_im.transpose(Image.FLIP_LEFT_RIGHT)
        b_arr = np.array(back_im, dtype=np.float32)
        b_arr[:, :, :3] *= 0.94
        Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save(back_p, "PNG")

        print(f"Refined {name} front & back saved.")

if __name__ == '__main__':
    refine_all_dresses()
