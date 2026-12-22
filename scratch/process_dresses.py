import os
from PIL import Image

def main():
    print("Inspecting dressing room images...")
    room_path = "assets/virtual_wardrobe_room.jpg"
    img = Image.open(room_path)
    w, h = img.size
    print(f"Room size: {w}x{h}")

    # Inspect the center pink dress on pedestal
    # In dressing_room_user_ref.jpg, the pink dress is centered around x=512 (50%), y from ~120 to ~410
    pink_crop = img.crop((390, 115, 630, 415))
    os.makedirs("assets/realistic_dresses", exist_ok=True)
    pink_crop.save("assets/realistic_dresses/test_pink_center.jpg", quality=95)
    print("Saved test_pink_center.jpg:", pink_crop.size)

    # Let's inspect the dresses on the rack:
    # 1. Ivory: around x=170..280, y=110..370
    # 2. Sapphire: around x=250..355, y=110..370
    # 3. Turquoise: around x=330..435, y=110..370
    # 4. Maroon: around x=585..685, y=110..370
    # 5. Lavender: around x=660..760, y=110..370
    # 6. Green/Noir: around x=735..840, y=110..370

    crops = {
        'ivory': (175, 115, 280, 375),
        'sapphire': (250, 115, 355, 375),
        'turquoise': (330, 115, 435, 375),
        'pink': (395, 115, 630, 415),
        'maroon': (585, 115, 685, 375),
        'lavender': (660, 115, 760, 375),
        'black': (735, 115, 840, 375),
    }

    for name, box in crops.items():
        c = img.crop(box)
        c.save(f"assets/realistic_dresses/test_{name}.jpg", quality=95)
        print(f"Cropped {name}: {c.size}")

if __name__ == '__main__':
    main()
