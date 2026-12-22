import numpy as np
from PIL import Image, ImageEnhance

def blend_dress(base_im, target_fabric_rgb, target_emb_rgb, is_light=False, noir=False):
    arr = np.array(base_im, dtype=np.float32)
    h, w = arr.shape[:2]

    alpha = arr[:, :, 3]
    dress_mask = alpha > 25
    y_grid, x_grid = np.mgrid[0:h, 0:w]

    # Hanger mask at top: keep original wooden brass hanger
    hanger_mask = (y_grid < 55) & (x_grid > 185) & (x_grid < 325) & (arr[:, :, 0] > 140) & (arr[:, :, 1] > 100) & (arr[:, :, 2] < 120) & dress_mask
    fabric_mask = dress_mask & (~hanger_mask)

    # Compute luminance of original (0..1)
    lum = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]) / 255.0

    # Embroidery mask: areas with high luminance (highlights and gold threadwork)
    emb_mask = fabric_mask & (lum > 0.58)
    # Soft embroidery weight (0..1)
    emb_weight = np.clip((lum - 0.52) / 0.32, 0, 1)

    tf_r, tf_g, tf_b = target_fabric_rgb
    te_r, te_g, te_b = target_emb_rgb

    out_arr = np.copy(arr)

    if noir:
        # Midnight Noir
        fabric_r = tf_r * (0.35 + 0.9 * lum)
        fabric_g = tf_g * (0.35 + 0.9 * lum)
        fabric_b = tf_b * (0.35 + 0.9 * lum)
        emb_r = te_r * (0.4 + 0.8 * lum)
        emb_g = te_g * (0.4 + 0.8 * lum)
        emb_b = te_b * (0.4 + 0.8 * lum)
    elif is_light:
        # Ivory Pearl
        fabric_r = tf_r * (0.75 + 0.28 * lum)
        fabric_g = tf_g * (0.75 + 0.28 * lum)
        fabric_b = tf_b * (0.75 + 0.28 * lum)
        emb_r = te_r * (0.65 + 0.40 * lum)
        emb_g = te_g * (0.65 + 0.40 * lum)
        emb_b = te_b * (0.65 + 0.40 * lum)
    else:
        # Vibrant rich silk (Sapphire, Maroon, Turquoise, Lavender)
        fabric_r = tf_r * (0.45 + 0.75 * lum)
        fabric_g = tf_g * (0.45 + 0.75 * lum)
        fabric_b = tf_b * (0.45 + 0.75 * lum)
        emb_r = te_r * (0.5 + 0.7 * lum)
        emb_g = te_g * (0.5 + 0.7 * lum)
        emb_b = te_b * (0.5 + 0.7 * lum)

    # Smooth blend between fabric and embroidery
    final_r = fabric_r * (1.0 - emb_weight) + emb_r * emb_weight
    final_g = fabric_g * (1.0 - emb_weight) + emb_g * emb_weight
    final_b = fabric_b * (1.0 - emb_weight) + emb_b * emb_weight

    out_arr[fabric_mask, 0] = final_r[fabric_mask]
    out_arr[fabric_mask, 1] = final_g[fabric_mask]
    out_arr[fabric_mask, 2] = final_b[fabric_mask]

    res_im = Image.fromarray(np.clip(out_arr, 0, 255).astype(np.uint8), "RGBA")
    return res_im

def main():
    base = Image.open("assets/realistic_dresses/pink_front.png").convert("RGBA")

    # Specifications matching haute couture Anarkali atelier
    specs = {
        'sapphire': {
            'fabric': (14, 48, 145),      # Majestic Royal Sapphire Blue
            'emb': (225, 235, 250),       # Sterling Silver Zardozi Bullion
            'light': False,
            'noir': False
        },
        'ivory': {
            'fabric': (248, 242, 232),    # Pearl Ivory Silk
            'emb': (220, 182, 115),       # Antique Gold Mukaish Pearls
            'light': True,
            'noir': False
        },
        'turquoise': {
            'fabric': (48, 168, 224),     # Firuzeh Sky Turquoise
            'emb': (228, 238, 250),       # Silver Gota Patti
            'light': False,
            'noir': False
        },
        'maroon': {
            'fabric': (128, 14, 42),      # Shehzadi Crimson Wine Velvet
            'emb': (238, 195, 112),       # Antique Gold Bullion Zardozi
            'light': False,
            'noir': False
        },
        'lavender': {
            'fabric': (165, 126, 198),    # Kashmir Lilac Lavender
            'emb': (235, 240, 252),       # Kashmiri Silver Resham
            'light': False,
            'noir': False
        },
        'black': {
            'fabric': (22, 26, 36),       # Midnight Noir Silk
            'emb': (238, 198, 115),       # Beaten Antique Gold Jharokhas
            'light': False,
            'noir': True
        }
    }

    for name, s in specs.items():
        front = blend_dress(base, s['fabric'], s['emb'], is_light=s['light'], noir=s['noir'])
        front_p = f"assets/realistic_dresses/{name}_front.png"
        back_p = f"assets/realistic_dresses/{name}_back.png"
        front.save(front_p, "PNG")

        back = front.transpose(Image.FLIP_LEFT_RIGHT)
        b_arr = np.array(back, dtype=np.float32)
        b_arr[:, :, :3] *= 0.94
        Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save(back_p, "PNG")
        print(f"Master blended {name} front & back saved.")

if __name__ == '__main__':
    main()
