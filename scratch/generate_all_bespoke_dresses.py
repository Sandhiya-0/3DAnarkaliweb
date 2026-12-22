import os
import numpy as np
from PIL import Image, ImageEnhance, ImageOps, ImageFilter

def create_bespoke_variants():
    base = Image.open("assets/realistic_dresses/pink_front.png").convert("RGBA")
    arr = np.array(base, dtype=np.float32)
    alpha = arr[:, :, 3]

    # Mask for dress vs background
    dress_mask = alpha > 20
    # Mask for hanger at top (keep golden wood hanger across all variants):
    h, w = arr.shape[:2]
    hanger_mask = (np.arange(h)[:, None] < int(h * 0.11)) & dress_mask

    # Separate fabric from gold embroidery:
    # Gold embroidery has higher brightness and yellowish tone (R > 140, G > 110)
    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]
    brightness = 0.299 * r + 0.587 * g + 0.114 * b
    
    # Embroidery detection on the base pink dress:
    # Embroidery is brighter and more yellow/gold than the pink fabric
    is_embroidery = (brightness > 135) & (g > 95) & (y_grid := np.arange(h)[:, None] > int(h * 0.11))

    # Definitions for each color variant:
    # target_hue / color mapping:
    # Each variant has: fabric_rgb, embroidery_rgb_boost (silver or gold), saturation, contrast
    variants = {
        'pink': {
            'type': 'gold_bullion',
            'tint': (1.0, 1.0, 1.0),
            'emb_silver': False
        },
        'sapphire': {
            'type': 'silver_zardozi',
            'fabric_r': 0.10,
            'fabric_g': 0.32,
            'fabric_b': 0.88,
            'emb_silver': True
        },
        'ivory': {
            'type': 'pearl_mukaish',
            'fabric_r': 0.96,
            'fabric_g': 0.93,
            'fabric_b': 0.88,
            'emb_silver': False, # antique gold + pearl
            'brightness_boost': 1.35
        },
        'turquoise': {
            'type': 'silver_gota',
            'fabric_r': 0.22,
            'fabric_g': 0.72,
            'fabric_b': 0.90,
            'emb_silver': True
        },
        'maroon': {
            'type': 'gold_bullion',
            'fabric_r': 0.62,
            'fabric_g': 0.08,
            'fabric_b': 0.22,
            'emb_silver': False
        },
        'lavender': {
            'type': 'silver_resham',
            'fabric_r': 0.68,
            'fabric_g': 0.52,
            'fabric_b': 0.85,
            'emb_silver': True
        },
        'black': {
            'type': 'gold_noir',
            'fabric_r': 0.12,
            'fabric_g': 0.14,
            'fabric_b': 0.20,
            'emb_silver': False
        }
    }

    for name, cfg in variants.items():
        if name == 'pink':
            # Save front and back directly
            base.save(f"assets/realistic_dresses/{name}_front.png")
            back = base.transpose(Image.FLIP_LEFT_RIGHT)
            b_arr = np.array(back, dtype=np.float32)
            b_arr[:, :, :3] *= 0.94
            Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA").save(f"assets/realistic_dresses/{name}_back.png")
            print(f"Bespoke variant {name} saved.")
            continue

        var_arr = np.copy(arr)
        norm_b = brightness / 255.0

        if cfg.get('brightness_boost'):
            # Ivory Pearl
            fr = cfg['fabric_r'] * 255.0
            fg = cfg['fabric_g'] * 255.0
            fb = cfg['fabric_b'] * 255.0
            # Fabric is luminous pearl ivory:
            var_arr[:, :, 0] = np.where(dress_mask & (~hanger_mask), fr * (0.65 + 0.35 * norm_b), var_arr[:, :, 0])
            var_arr[:, :, 1] = np.where(dress_mask & (~hanger_mask), fg * (0.65 + 0.35 * norm_b), var_arr[:, :, 1])
            var_arr[:, :, 2] = np.where(dress_mask & (~hanger_mask), fb * (0.65 + 0.35 * norm_b), var_arr[:, :, 2])
            # Embroidery on ivory: rich antique gold & pearl (high contrast)
            gold_emb_r = 230.0 * norm_b
            gold_emb_g = 195.0 * norm_b
            gold_emb_b = 130.0 * norm_b
            var_arr[:, :, 0] = np.where(is_embroidery, gold_emb_r, var_arr[:, :, 0])
            var_arr[:, :, 1] = np.where(is_embroidery, gold_emb_g, var_arr[:, :, 1])
            var_arr[:, :, 2] = np.where(is_embroidery, gold_emb_b, var_arr[:, :, 2])

        elif name == 'black':
            # Midnight Noir with rich antique gold bullion
            fr = cfg['fabric_r'] * 255.0
            fg = cfg['fabric_g'] * 255.0
            fb = cfg['fabric_b'] * 255.0
            # Deep noir silk fabric:
            var_arr[:, :, 0] = np.where(dress_mask & (~hanger_mask), fr * (0.5 + 0.9 * norm_b), var_arr[:, :, 0])
            var_arr[:, :, 1] = np.where(dress_mask & (~hanger_mask), fg * (0.5 + 0.9 * norm_b), var_arr[:, :, 1])
            var_arr[:, :, 2] = np.where(dress_mask & (~hanger_mask), fb * (0.5 + 0.9 * norm_b), var_arr[:, :, 2])
            # Dense antique gold bullion zardozi on noir:
            gold_r = 235.0 * (0.3 + 0.7 * norm_b)
            gold_g = 195.0 * (0.3 + 0.7 * norm_b)
            gold_b = 115.0 * (0.3 + 0.7 * norm_b)
            var_arr[:, :, 0] = np.where(is_embroidery, gold_r, var_arr[:, :, 0])
            var_arr[:, :, 1] = np.where(is_embroidery, gold_g, var_arr[:, :, 1])
            var_arr[:, :, 2] = np.where(is_embroidery, gold_b, var_arr[:, :, 2])

        else:
            # Color tints (Sapphire, Turquoise, Maroon, Lavender)
            fr = cfg['fabric_r']
            fg = cfg['fabric_g']
            fb = cfg['fabric_b']

            # Fabric gets deep rich dye:
            target_lum = norm_b * 1.05
            var_arr[:, :, 0] = np.where(dress_mask & (~hanger_mask), fr * 255.0 * target_lum, var_arr[:, :, 0])
            var_arr[:, :, 1] = np.where(dress_mask & (~hanger_mask), fg * 255.0 * target_lum, var_arr[:, :, 1])
            var_arr[:, :, 2] = np.where(dress_mask & (~hanger_mask), fb * 255.0 * target_lum, var_arr[:, :, 2])

            if cfg['emb_silver']:
                # Sterling silver bullion zardozi: high brightness, low saturation, gleaming silver/white
                silver_val = np.clip(brightness * 1.35 + 25.0, 0, 255)
                var_arr[:, :, 0] = np.where(is_embroidery, silver_val * 0.95, var_arr[:, :, 0])
                var_arr[:, :, 1] = np.where(is_embroidery, silver_val * 0.98, var_arr[:, :, 1])
                var_arr[:, :, 2] = np.where(is_embroidery, silver_val * 1.05, var_arr[:, :, 2])
            else:
                # Gold bullion zardozi on maroon:
                gold_r = 240.0 * (0.4 + 0.6 * norm_b)
                gold_g = 200.0 * (0.4 + 0.6 * norm_b)
                gold_b = 120.0 * (0.4 + 0.6 * norm_b)
                var_arr[:, :, 0] = np.where(is_embroidery, gold_r, var_arr[:, :, 0])
                var_arr[:, :, 1] = np.where(is_embroidery, gold_g, var_arr[:, :, 1])
                var_arr[:, :, 2] = np.where(is_embroidery, gold_b, var_arr[:, :, 2])

        # Clip and convert to PIL Image
        var_im = Image.fromarray(np.clip(var_arr, 0, 255).astype(np.uint8), "RGBA")
        
        # Save Front
        front_path = f"assets/realistic_dresses/{name}_front.png"
        var_im.save(front_path, "PNG")

        # Save Back (Mirrored + subtle rear lighting adjustment)
        back = var_im.transpose(Image.FLIP_LEFT_RIGHT)
        b_arr = np.array(back, dtype=np.float32)
        b_arr[:, :, :3] *= 0.94
        back_final = Image.fromarray(np.clip(b_arr, 0, 255).astype(np.uint8), "RGBA")
        back_path = f"assets/realistic_dresses/{name}_back.png"
        back_final.save(back_path, "PNG")

        print(f"Bespoke variant {name} saved: {front_path}")

if __name__ == '__main__':
    create_bespoke_variants()
