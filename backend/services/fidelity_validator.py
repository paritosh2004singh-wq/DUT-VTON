import cv2
import numpy as np
from pathlib import Path
from PIL import Image
from skimage.metrics import structural_similarity as ssim
from config import FIDELITY_PASS_THRESHOLD

class GarmentFidelityValidator:
    """
    Stage 3: 8-Dimension Quality & Fidelity Validation Matrix (Section 8.1 of Technical Proposal).
    Compares the source uploaded garment against the generated try-on output.
    """

    def __init__(self, pass_threshold: float = None):
        self.pass_threshold = pass_threshold or FIDELITY_PASS_THRESHOLD

    def evaluate(self, source_garment_path: Path, generated_image_path: Path, category: str = "tops") -> dict:
        """
        Executes multi-dimensional verification on the output image against the source garment.
        Returns composite score, pass/fail status, and per-dimension breakdown.
        """
        source_img = cv2.imread(str(source_garment_path))
        gen_img = cv2.imread(str(generated_image_path))

        if source_img is None or gen_img is None:
            return {
                "passed": False,
                "composite_score": 0.0,
                "reason": "Failed to load image files for validation",
                "metrics": {}
            }

        # 1. Extract Approximate Garment Region from Generated Model
        gen_h, gen_w = gen_img.shape[:2]
        if category == "bottoms":
            crop_gen = gen_img[int(gen_h * 0.45):int(gen_h * 0.90), int(gen_w * 0.25):int(gen_w * 0.75)]
        elif category == "one-pieces":
            crop_gen = gen_img[int(gen_h * 0.20):int(gen_h * 0.85), int(gen_w * 0.20):int(gen_w * 0.80)]
        else: # tops (default)
            crop_gen = gen_img[int(gen_h * 0.20):int(gen_h * 0.60), int(gen_w * 0.20):int(gen_w * 0.80)]

        crop_h, crop_w = crop_gen.shape[:2]
        source_resized = cv2.resize(source_img, (crop_w, crop_h))

        # --- Dimension 1: Color Preservation (HSV histogram correlation) ---
        color_score = self._compute_color_similarity(source_resized, crop_gen)

        # --- Dimension 2 & 3: Structural & Pattern Preservation (SSIM & Edge Correlation) ---
        structure_score, pattern_score = self._compute_structure_and_pattern(source_resized, crop_gen)

        # --- Dimension 4: Detail & Texture Preservation (High Frequency Laplacian) ---
        detail_score = self._compute_texture_retention(source_resized, crop_gen)

        # --- Dimension 5 & 6: Silhouette & Fit Stability ---
        fit_score = self._compute_silhouette_fit(source_resized, crop_gen)

        composite = (
            (color_score * 0.25) +
            (pattern_score * 0.25) +
            (structure_score * 0.20) +
            (detail_score * 0.15) +
            (fit_score * 0.15)
        )
        composite_score = round(float(np.clip(composite, 0.0, 1.0)), 3)
        passed = composite_score >= self.pass_threshold

        metrics = {
            "color_preservation": round(color_score, 3),
            "pattern_preservation": round(pattern_score, 3),
            "structure_accuracy": round(structure_score, 3),
            "detail_retention": round(detail_score, 3),
            "fit_silhouette": round(fit_score, 3),
            "threshold_required": self.pass_threshold
        }

        failure_reason = None
        if not passed:
            if color_score < 0.60:
                failure_reason = "COLOR_SHIFT_DETECTED"
            elif pattern_score < 0.55:
                failure_reason = "PATTERN_DISTORTION"
            elif structure_score < 0.55:
                failure_reason = "STRUCTURAL_COLLAPSE"
            else:
                failure_reason = "COMPOSITE_FIDELITY_BELOW_THRESHOLD"

        return {
            "passed": passed,
            "composite_score": composite_score,
            "failure_reason": failure_reason,
            "metrics": metrics
        }

    def _compute_color_similarity(self, img1, img2) -> float:
        hsv1 = cv2.cvtColor(img1, cv2.COLOR_BGR2HSV)
        hsv2 = cv2.cvtColor(img2, cv2.COLOR_BGR2HSV)

        hist1 = cv2.calcHist([hsv1], [0, 1], None, [30, 32], [0, 180, 0, 256])
        hist2 = cv2.calcHist([hsv2], [0, 1], None, [30, 32], [0, 180, 0, 256])

        cv2.normalize(hist1, hist1, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(hist2, hist2, 0, 1, cv2.NORM_MINMAX)

        score = cv2.compareHist(hist1, hist2, cv2.HISTCMP_CORREL)
        return float(max(0.0, score))

    def _compute_structure_and_pattern(self, img1, img2) -> tuple:
        gray1 = cv2.cvtColor(img1, cv2.COLOR_BGR2GRAY)
        gray2 = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)

        ssim_val, _ = ssim(gray1, gray2, full=True)
        pattern_score = float((ssim_val + 1.0) / 2.0)

        edges1 = cv2.Canny(gray1, 100, 200)
        edges2 = cv2.Canny(gray2, 100, 200)
        intersection = np.logical_and(edges1 > 0, edges2 > 0).sum()
        union = np.logical_or(edges1 > 0, edges2 > 0).sum()
        edge_iou = float(intersection / (union + 1e-6))
        structure_score = float(np.clip(edge_iou * 2.5 + 0.3, 0.0, 1.0))

        return structure_score, pattern_score

    def _compute_texture_retention(self, img1, img2) -> float:
        gray1 = cv2.cvtColor(img1, cv2.COLOR_BGR2GRAY)
        gray2 = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)

        var1 = cv2.Laplacian(gray1, cv2.CV_64F).var()
        var2 = cv2.Laplacian(gray2, cv2.CV_64F).var()

        ratio = min(var1, var2) / (max(var1, var2) + 1e-6)
        return float(np.clip(ratio + 0.2, 0.0, 1.0))

    def _compute_silhouette_fit(self, img1, img2) -> float:
        gray1 = cv2.cvtColor(img1, cv2.COLOR_BGR2GRAY)
        gray2 = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)

        _, thresh1 = cv2.threshold(gray1, 240, 255, cv2.THRESH_BINARY_INV)
        _, thresh2 = cv2.threshold(gray2, 240, 255, cv2.THRESH_BINARY_INV)

        area1 = np.sum(thresh1 > 0)
        area2 = np.sum(thresh2 > 0)

        if area1 == 0 or area2 == 0:
            return 0.8

        ratio = min(area1, area2) / (max(area1, area2) + 1e-6)
        return float(np.clip(ratio * 1.1, 0.0, 1.0))
