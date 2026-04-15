import sys
import requests
from PIL import Image
from transformers import TrOCRProcessor, VisionEncoderDecoderModel

# Выберите модель
MODEL_NAME = "microsoft/trocr-large-printed"

def load_image(path: str) -> Image.Image:
    """Загружает изображение по URL или локальному пути."""
    if path.startswith("http://") or path.startswith("https://"):
        response = requests.get(path, stream=True, timeout=15)
        response.raise_for_status()
        image = Image.open(response.raw).convert("RGB")
    else:
        image = Image.open(path).convert("RGB")
    return image

def recognize(image_paths: list[str], processor, model) -> list[dict]:
    """Распознаёт текст на списке изображений."""
    results = []
    for i, path in enumerate(image_paths, 1):
        print(f"[{i}/{len(image_paths)}] Обработка: {path}")
        try:
            image = load_image(path)
            pixel_values = processor(image, return_tensors="pt").pixel_values
            generated_ids = model.generate(pixel_values)
            text = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
            results.append({"path": path, "text": text, "error": None})
        except Exception as e:
            results.append({"path": path, "text": None, "error": str(e)})
            print(f"  Ошибка: {e}")
    return results

def main():
    # Ссылки можно передать как аргументы командной строки:
    #   python ocr_images.py https://... https://... local.png
    # Или задать прямо здесь:
    default_images = [
        "https://example.com/image1.jpg",
        "https://example.com/image2.jpg",
        # Добавляй сколько угодно ссылок
    ]

    image_paths = sys.argv[1:] if len(sys.argv) > 1 else default_images

    if not image_paths:
        print("Укажи хотя бы одну ссылку или локальный путь к изображению.")
        sys.exit(1)

    print(f"Загрузка модели: {MODEL_NAME}")
    processor = TrOCRProcessor.from_pretrained(MODEL_NAME)
    model = VisionEncoderDecoderModel.from_pretrained(MODEL_NAME)
    print("Модель загружена.\n")

    results = recognize(image_paths, processor, model)

    print("\n" + "=" * 60)
    print("РЕЗУЛЬТАТЫ:")
    print("=" * 60)
    for r in results:
        print(f"\nФайл: {r['path']}")
        if r["error"]:
            print(f"  Ошибка: {r['error']}")
        else:
            print(f"  Текст: {r['text']}")

if __name__ == "__main__":
    main()
