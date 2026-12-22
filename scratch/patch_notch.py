import numpy as np
from PIL import Image

def patch_notch():
    im = Image.open("assets/realistic_dresses/pink_front.png").convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    h, w = arr.shape[:2]

    # Find the notch: it's on the right side around y in [440..465], x in [360..425] where alpha was zeroed out or brightness was odd
    # Let's inspect that region:
    # We can fill any missing alpha hole in the skirt envelope:
    y_grid, x_grid = np.mgrid[0:h, 0:w]
    
    # Skirt right edge is around x = 370..415 at y = 440..465
    notch_area = (y_grid >= 435) & (y_grid <= 470) & (x_grid >= 360) & (x_grid <= 425)
    
    # For pixels in notch_area where alpha is < 100 but x is within the natural skirt curve:
    # Sample from 15 pixels above (y - 15)
    patch_sample = np.roll(arr, 15, axis=0) # take pixels from above
    
    # If alpha is cut in the notch:
    arr[notch_area & (arr[:, :, 3] < 200)] = patch_sample[notch_area & (arr[:, :, 3] < 200)]

    # Smooth the patch
    patched_im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    patched_im.save("assets/realistic_dresses/pink_front.png", "PNG")
    print("Notch smoothly patched.")

if __name__ == '__main__':
    patch_notch()
