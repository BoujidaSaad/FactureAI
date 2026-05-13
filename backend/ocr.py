# backend/ocr.py
import easyocr
from pdf2image import convert_from_path
from PIL import Image
import numpy as np
import cv2
import os

reader_latin = easyocr.Reader(['fr', 'en'], gpu=False)
reader_arabic = easyocr.Reader(['ar', 'en'], gpu=False)

def preprocess_image(image):
    """Ameliore la qualite de l'image avant OCR"""
    img_array = np.array(image)
    gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
    denoised = cv2.fastNlMeansDenoising(gray, h=10)
    _, binary = cv2.threshold(
        denoised, 0, 255,
        cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )
    return binary

def extract_text(filepath: str) -> dict:
    texts = []
    confidences = []

    try:
        if filepath.lower().endswith('.pdf'):
            images = convert_from_path(filepath, dpi=300)
            for img in images:
                processed = preprocess_image(img)
                # Essayer les deux readers
                for reader in [reader_latin, reader_arabic]:
                    results = reader.readtext(processed)
                    for (_, text, conf) in results:
                        if text.strip():
                            texts.append(text.strip())
                            confidences.append(conf)
        else:
            img = Image.open(filepath)
            processed = preprocess_image(img)
            for reader in [reader_latin, reader_arabic]:
                results = reader.readtext(processed)
                for (_, text, conf) in results:
                    if text.strip():
                        texts.append(text.strip())
                        confidences.append(conf)

        full_text = ' '.join(texts)
        avg_confidence = round(
            sum(confidences) / len(confidences) * 100
        ) if confidences else 0

        return {
            "text": full_text,
            "confidence": avg_confidence,
            "success": True
        }

    except Exception as e:
        return {
            "text": "",
            "confidence": 0,
            "success": False,
            "error": str(e)
        }