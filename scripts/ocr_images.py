import requests
from PIL import Image
from transformers import TrOCRProcessor, VisionEncoderDecoderModel

# Функция для загрузки изображения (локальное или из URL)
def load_image(image_path):
    if image_path.startswith('http'):
        image = Image.open(requests.get(image_path, stream=True).raw).convert('RGB')
    else:
        image = Image.open(image_path).convert('RGB')
    return image

# Выберите одну из моделей из списка выше
model_name = "microsoft/trocr-large-printed"  # Замените на нужную модель

# Загрузка процессора и модели
processor = TrOCRProcessor.from_pretrained(model_name)
model = VisionEncoderDecoderModel.from_pretrained(model_name)

# Укажите пути или ссылки на изображения (можно добавить любое количество)
images = [
    "7.png",  # Или URL: "https://example.com/image.jpg"
]

for image_path in images:
    image = load_image(image_path)

    # Обработка изображения
    pixel_values = processor(image, return_tensors="pt").pixel_values
    generated_ids = model.generate(pixel_values)

    # Декодирование текста
    generated_text = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
    print(f"Изображение: {image_path}")
    print("Распознанный текст:")
    print(generated_text)
    print()
