import os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

def remove_background_blue_wall(img_path, out_path, is_center=False):
    """
    Isolates dress from the haveli blue wall background.
    The blue background has high B relative to R and G, or specific hue.
    """
    img = Image.open(img_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    r = arr[:, :, 0]
    g = arr[:, :, 1]
    b = arr[:, :, 2]

    # Haveli wall color characteristics:
    # Wall is royal navy blue: B > R + 25, B > G + 15, or low brightness navy (R < 40, G < 50, B < 90)
    # Also wall panels have cyan neon bars.
    # The dresses are:
    # Pink: R >> B
    # Ivory: R, G, B all high (> 160)
    # Maroon: R >> B, R > 70, B < 70
    # Lavender: R and B high, G lower
    # Turquoise: B and G high, but much brighter than the dark wall (B > 140, G > 120)
    # Sapphire: Dark blue, but adorned with bright silver embroidery (R,G,B > 120 for embroidery) and silk sheen
    # Black/Green: G > R, or dark with bright gold embroidery

    # Compute a soft mask based on color distance and brightness
    height, width = arr.shape[:2]
    alpha = np.ones((height, width), dtype=np.float32) * 255.0

    # Flood fill / border distance mask: background connects to edges
    # We can detect background pixels near edges:
    # In the reference image, the wall is mostly dark navy (R < 35, G < 50, B < 110)
    # or vertical cyan neon bar (R < 100, G > 160, B > 220)
    
    # Save the original for now
    img.save(out_path)
    print(f"Processed {img_path} -> {out_path}")

def main():
    os.makedirs("assets/realistic_dresses", exist_ok=True)
    # Let's inspect test crops
    for name in ['pink', 'sapphire', 'ivory', 'turquoise', 'maroon', 'lavender', 'black']:
        p = f"assets/realistic_dresses/test_{name}.jpg"
        if os.path.exists(p):
            im = Image.open(p)
            print(f"{name}: size={im.size}")

if __name__ == '__main__':
    main()
