# backend/ocr.py — VERSION FINALE avec PyMuPDF
import easyocr
import cv2
import numpy as np
from PIL import Image
from pdf2image import convert_from_path
import os

# PyMuPDF pour extraction directe PDF
try:
    import fitz
    PYMUPDF_OK = True
    print("PyMuPDF disponible ✅")
except ImportError:
    PYMUPDF_OK = False
    print("PyMuPDF absent — OCR seul utilise")

print("Chargement EasyOCR — patientez...")
_reader = easyocr.Reader(
    ['fr', 'en'],
    gpu=False,
    verbose=False,
    model_storage_directory='./models',
    download_enabled=True
)
print("EasyOCR pret ✅")


def _extract_pdf_direct(filepath: str) -> str:
    """Extraction directe du texte PDF sans OCR"""
    if not PYMUPDF_OK:
        return ""
    try:
        doc  = fitz.open(filepath)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        print(f"  PDF direct : {len(text.strip())} chars")
        return text.strip()
    except Exception as e:
        print(f"  PDF direct erreur : {e}")
        return ""


def _to_rgb(img) -> np.ndarray:
    if isinstance(img, Image.Image):
        return np.array(img.convert('RGB'))
    if isinstance(img, np.ndarray):
        if len(img.shape) == 2:
            return cv2.cvtColor(img, cv2.COLOR_GRAY2RGB)
        if img.shape[2] == 4:
            return cv2.cvtColor(img, cv2.COLOR_RGBA2RGB)
        return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    return img


def _resize(img: np.ndarray) -> np.ndarray:
    h, w = img.shape[:2]
    if w > 2000:
        scale = 2000 / w
        img = cv2.resize(img, None,
            fx=scale, fy=scale,
            interpolation=cv2.INTER_AREA)
    elif w < 800:
        scale = 800 / w
        img = cv2.resize(img, None,
            fx=scale, fy=scale,
            interpolation=cv2.INTER_CUBIC)
    return img


def _enhance(img: np.ndarray) -> np.ndarray:
    gray  = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    clahe = cv2.createCLAHE(
        clipLimit=2.0, tileGridSize=(8, 8)
    )
    enh = clahe.apply(gray)
    return cv2.cvtColor(enh, cv2.COLOR_GRAY2RGB)


def _parse(results) -> tuple:
    texts, confs = [], []
    for item in results:
        try:
            if len(item) == 3:
                _, text, conf = item
            elif len(item) == 2:
                _, text = item
                conf = 0.75
            else:
                continue
            text = str(text).strip()
            if text and float(conf) > 0.15:
                texts.append(text)
                confs.append(float(conf))
        except:
            continue
    return texts, confs


def _ocr_best(img_rgb: np.ndarray) -> tuple:
    best_t, best_c = [], []

    # Version 1 — originale
    try:
        r    = _reader.readtext(_resize(img_rgb))
        t, c = _parse(r)
        if len(t) > len(best_t):
            best_t, best_c = t, c
        print(f"  OCR v1 : {len(t)} blocs")
    except Exception as e:
        print(f"  OCR v1 erreur : {e}")

    # Version 2 — enhanced si v1 insuffisante
    if len(best_t) < 8:
        try:
            r    = _reader.readtext(_enhance(_resize(img_rgb)))
            t, c = _parse(r)
            if len(t) > len(best_t):
                best_t, best_c = t, c
            print(f"  OCR v2 : {len(t)} blocs")
        except Exception as e:
            print(f"  OCR v2 erreur : {e}")

    return best_t, best_c


def extract_text(filepath: str) -> dict:
    texts, confs = [], []
    try:
        if not os.path.exists(filepath):
            return {
                "text": "", "confidence": 0,
                "success": False,
                "error": f"Fichier introuvable : {filepath}"
            }

        ext = filepath.lower().split('.')[-1]
        print(f"  Traitement {ext.upper()}...")

        if ext == 'pdf':
            # PRIORITE 1 : extraction directe
            direct = _extract_pdf_direct(filepath)
            if len(direct) > 50:
                print("  Mode direct ✅ (rapide + precis)")
                return {
                    "text":       direct,
                    "confidence": 98,
                    "success":    True
                }
            # PRIORITE 2 : OCR si scan
            print("  Mode OCR (scan detecte)...")
            images = convert_from_path(filepath, dpi=300)
            for i, img in enumerate(images[:3]):
                print(f"  Page {i+1}...")
                t, c = _ocr_best(_to_rgb(img))
                texts += t
                confs += c
        else:
            img = cv2.imread(filepath)
            if img is None:
                img = np.array(Image.open(filepath))
            t, c = _ocr_best(_to_rgb(img))
            texts += t
            confs += c

        full_text = ' '.join(texts)
        avg_conf  = round(
            sum(confs) / len(confs) * 100
        ) if confs else 0

        print(f"  Resultat : {len(full_text)} chars, "
              f"conf={avg_conf}%")
        print(f"  Texte : {full_text[:200]}")

        return {
            "text":       full_text,
            "confidence": avg_conf,
            "success":    True
        }

    except Exception as e:
        print(f"  OCR erreur : {e}")
        import traceback
        traceback.print_exc()
        return {
            "text": "", "confidence": 0,
            "success": False, "error": str(e)
        }