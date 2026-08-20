import os
import time
import base64
import logging
import httpx
from pathlib import Path
from PIL import Image
from fashn import Fashn
from config import FASHN_API_KEY, OUTPUTS_DIR

logger = logging.getLogger(__name__)

class FashnAPIClient:
    """
    Stage 2: Virtual Try-On Engine using official fashn Python SDK.
    """

    def __init__(self, api_key: str = None):
        self.api_key = api_key or FASHN_API_KEY
        self.client = None

        if self.api_key:
            try:
                self.client = Fashn(api_key=self.api_key)
                logger.info("Official fashn Python SDK client initialized successfully.")
            except Exception as e:
                logger.error(f"Failed to initialize fashn client: {e}")

    @staticmethod
    def encode_image_to_data_uri(image_path: Path) -> str:
        """Encodes local image file to base64 data URI."""
        with open(image_path, "rb") as image_file:
            encoded_bytes = base64.b64encode(image_file.read()).decode("utf-8")
        ext = image_path.suffix.lower().replace(".", "")
        mime = f"image/{'jpeg' if ext in ['jpg', 'jpeg'] else 'png'}"
        return f"data:{mime};base64,{encoded_bytes}"

    def run_tryon(
        self,
        garment_image_path: Path,
        model_image_path: Path,
        category: str = "tops",
        mode: str = "quality",
        nsfw_filter: bool = True,
        cover_feet: bool = False,
        adjust_hands: bool = False,
        timeout: int = 180
    ) -> Path:
        """
        Executes virtual try-on using the official FASHN Python SDK predictions.subscribe.
        """
        if not self.api_key:
            logger.warning("No FASHN_API_KEY configured in backend/.env. Running fallback simulation.")
            return self._simulate_tryon(garment_image_path, model_image_path)

        garment_data_uri = self.encode_image_to_data_uri(garment_image_path)
        model_data_uri = self.encode_image_to_data_uri(model_image_path)

        if self.client:
            # 1. Try tryon-max model
            try:
                logger.info("Dispatching to FASHN SDK subscribe (model: tryon-max)...")
                max_inputs = {
                    "model_image": model_data_uri,
                    "product_image": garment_data_uri,
                    "generation_mode": "quality" if mode == "quality" else "balanced",
                    "output_format": "png"
                }
                prediction = self.client.predictions.subscribe(
                    model_name="tryon-max",
                    inputs=max_inputs
                )
                logger.info(f"FASHN tryon-max status: {getattr(prediction, 'status', None)}")
                if getattr(prediction, "status", None) == "completed" and getattr(prediction, "output", None):
                    result_url = prediction.output[0]
                    return self._download_and_save(result_url, prefix="fashn_max")
                elif getattr(prediction, "error", None):
                    logger.warning(f"tryon-max reported: {prediction.error}. Attempting tryon-v1.6 fallback...")
            except Exception as e:
                logger.warning(f"tryon-max failed ({e}). Falling back to tryon-v1.6...")

            # 2. Try tryon-v1.6 category-guided model
            try:
                logger.info(f"Dispatching to FASHN SDK subscribe (model: tryon-v1.6, category: {category})...")
                v16_inputs = {
                    "model_image": model_data_uri,
                    "garment_image": garment_data_uri,
                    "category": category if category in ["tops", "bottoms", "one-pieces", "auto"] else "auto",
                    "mode": mode if mode in ["performance", "balanced", "quality"] else "quality",
                    "output_format": "png"
                }
                prediction = self.client.predictions.subscribe(
                    model_name="tryon-v1.6",
                    inputs=v16_inputs
                )
                logger.info(f"FASHN tryon-v1.6 status: {getattr(prediction, 'status', None)}")
                if getattr(prediction, "status", None) == "completed" and getattr(prediction, "output", None):
                    result_url = prediction.output[0]
                    return self._download_and_save(result_url, prefix="fashn_v16")
                else:
                    error_msg = getattr(prediction, "error", None) or "Fashn returned no output images"
                    raise RuntimeError(f"FASHN generation failed: {error_msg}")
            except Exception as e:
                logger.error(f"FASHN SDK call failed: {e}", exc_info=True)
                raise

        raise RuntimeError("Fashn SDK client is not initialized.")

    def _download_and_save(self, image_url: str, prefix: str = "out") -> Path:
        """Downloads result image URL and stores in storage/outputs."""
        with httpx.Client(timeout=45.0) as client:
            res = client.get(image_url)
            output_filename = f"{prefix}_{uuid_hex()}_result.png"
            output_path = OUTPUTS_DIR / output_filename
            with open(output_path, "wb") as f:
                f.write(res.content)
            logger.info(f"Downloaded and saved try-on result to: {output_path}")
            return output_path

    def _simulate_tryon(self, garment_path: Path, model_path: Path) -> Path:
        output_filename = f"sim_{uuid_hex()}_result.png"
        output_path = OUTPUTS_DIR / output_filename

        model_img = Image.open(model_path).convert("RGBA")
        garment_img = Image.open(garment_path).convert("RGBA")

        gw, gh = garment_img.size
        target_w = int(model_img.width * 0.45)
        target_h = int(target_w * (gh / gw))
        garment_resized = garment_img.resize((target_w, target_h), Image.Resampling.LANCZOS)

        paste_x = (model_img.width - target_w) // 2
        paste_y = int(model_img.height * 0.28)
        model_img.paste(garment_resized, (paste_x, paste_y), garment_resized)

        model_img.convert("RGB").save(output_path, "PNG")
        logger.info(f"Simulated try-on composite saved at: {output_path}")
        return output_path

def uuid_hex():
    import uuid
    return uuid.uuid4().hex
