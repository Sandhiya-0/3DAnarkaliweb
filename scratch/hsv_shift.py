import colorsys
import numpy as np
from PIL import Image

def hsv_transform():
    im = Image.open("assets/realistic_dresses/pink_front.png").convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    h, w = arr.shape[:2]

    # Convert RGB (0..1) to HSV
    rgb = arr[:, :, :3] / 255.0
    alpha = arr[:, :, 3]
    dress_mask = alpha > 15
    # Keep hanger unchanged (top 11%)
    hanger_mask = (np.arange(h)[:, None] < int(h * 0.11)) & dress_mask
    fabric_mask = dress_mask & (~hanger_mask)

    # Flatten for fast colorsys or vectorized HSV
    # Let's vectorize RGB to HSV
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    v = maxc
    deltac = maxc - minc
    
    s = np.zeros_like(maxc)
    nonzero_max = maxc > 1e-5
    s[nonzero_max] = deltac[nonzero_max] / maxc[nonzero_max]
    
    h_arr = np.zeros_like(maxc)
    # Hue calculation
    mask_r = (maxc == r) & (deltac > 1e-5)
    mask_g = (maxc == g) & (deltac > 1e-5)
    mask_b = (maxc == b) & (deltac > 1e-5)
    
    h_arr[mask_r] = ((g[mask_r] - b[mask_r]) / deltac[mask_r]) % 6.0
    h_arr[mask_g] = ((b[mask_g] - r[mask_g]) / deltac[mask_g]) + 2.0
    h_arr[mask_b] = ((r[mask_b] - g[mask_b]) / deltac[mask_b]) + 4.0
    h_arr = h_arr / 6.0 # 0..1

    def hsv_to_rgb_arr(H, S, V):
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

    variants_hsv = {
        'sapphire': {
            'target_hue': 222.0 / 360.0, # Royal Sapphire Blue
            'sat_mult': 1.15,
            'val_mult': 0.92
        },
        'turquoise': {
            'target_hue': 195.0 / 360.0, # Sky Turquoise
            'sat_mult': 1.05,
            'val_mult': 1.08
        },
        'maroon': {
            'target_hue': 348.0 / 360.0, # Crimson Wine Velvet
            'sat_mult': 1.25,
            'val_mult': 0.78
        },
        'lavender': {
            'target_hue': 275.0 / 360.0, # Kashmiri Lilac
            'sat_mult': 0.85,
            'val_mult': 1.05
        },
        'ivory': {
            'target_hue': 40.0 / 360.0,  # Warm Pearl Ivory
            'sat_mult': 0.22,
            'val_mult': 1.18
        },
        'black': {
            'target_hue': 220.0 / 360.0, # Noir
            'sat_mult': 0.35,
            'val_mult': 0.42
        }
    }

    for name, params in variants_hsv.items():
        new_h = np.copy(h_arr)
        new_s = np.copy(s)
        new_v = np.copy(v)

        # Smoothly apply target hue to fabric
        new_h[fabric_mask] = params['target_hue']
        new_s[fabric_mask] = np.clip(new_s[fabric_mask] * params['sat_mult'], 0, 1)
        new_v[fabric_mask] = np.clip(new_v[fabric_mask] * params['val_mult'], 0, 1)

        # For Noir/Black, ensure gold embroidery pops with antique bullion warmth
        if name == 'black':
            emb_mask = fabric_mask & (v > 0.48) & (s > 0.15)
            new_h[emb_mask] = 42.0 / 360.0 # Rich gold
            new_s[emb_mask] = 0.75
            new_v[emb_mask] = np.clip(v[emb_mask] * 1.5, 0, 1)

        # For Sapphire & Turquoise, give embroidery silver sheen:
        if name in ['sapphire', 'turquoise', 'lavender']:
            emb_mask = fabric_mask & (v > 0.52)
            # Sterling silver zardozi
            new_s[emb_mask] = np.clip(new_s[emb_mask] * 0.45, 0, 1)
            new_v[emb_mask] = np.clip(new_v[emb_mask] * 1.25, 0, 1)

        new_rgb = hsv_to_rgb_arr(new_h, new_s, new_v) * 255.0
        
        # Combine with original alpha and hanger
        out_arr = np.copy(arr)
        out_arr[fabric_mask, :3] = new_rgb[fabric_mask]

        out_im = Image.fromarray(np.clip(out_arr, 0, 255).astype(np.uint8), "RGBA")
        front_p = f"assets/realistic_dresses/{name}_front.png"
        back_p = f"assets/realistic_dresses/{name}_back.png"
        out_im.save(front_p, "PNG")

        # Back view
        back_im = out_im.transpose(Image.FLIP_LEFT_RIGHT)
        back_arr = np.array(back_im, dtype=np.float32)
        back_arr[:, :, :3] *= 0.94
        Image.fromarray(np.clip(back_arr, 0, 255).astype(np.uint8), "RGBA").save(back_p, "PNG")

        print(f"HSV transformed {name}: {front_p}")

if __name__ == '__main__':
    hsv_transform()
