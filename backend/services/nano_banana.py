import os
import uuid
import logging
from pathlib import Path
from PIL import Image, ImageDraw
from google import genai
from config import MODELS_DIR, GEMINI_API_KEY

logger = logging.getLogger(__name__)

class NanoBananaModelService:
    """
    Stage 1: Demographic Base Model Generator using official google-genai Python SDK.
    Generates diverse high-fashion human models on clean studio backdrops.
    """

    def __init__(self, api_key: str = None):
        self.api_key = api_key or GEMINI_API_KEY
        self.client = None

        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
                logger.info("Official google-genai SDK client initialized successfully.")
            except Exception as e:
                logger.error(f"Failed to initialize google-genai client: {e}")

    def generate_base_model(
        self,
        ethnicity: str = "South Asian",
        gender: str = "female",
        age: int = 25,
        body_type: str = "athletic",
        pose: str = "standing full body front view",
        custom_prompt: str = None
    ) -> Path:
        """
        Generates a clean studio base model image for virtual try-on using google-genai SDK.
        """
        model_id = uuid.uuid4().hex
        output_path = MODELS_DIR / f"{model_id}_{ethnicity.lower().replace(' ', '_')}_{gender}.png"

        prompt = custom_prompt or (
            f"A waist-up, commercial fashion catalog photograph of a {age}-year-old {ethnicity} {gender} model, "
            f"{body_type} body build, straight-on catalog pose looking at camera, neutral confident expression, "
            f"wearing a plain, well-fitted white crewneck t-shirt. "
            f"Clean, flat light grey studio background, even and soft commercial lighting, "
            f"photorealistic 8k, sharp focus, high-end e-commerce photography."
        )

        logger.info(f"Generating demographic model via google-genai SDK: '{ethnicity} {gender}'")

        if self.client and self.api_key:
            import base64
            # 1. Attempt using gemini-3.1-flash-lite-image via interactions API
            try:
                interaction = self.client.interactions.create(
                    model='gemini-3.1-flash-lite-image',
                    input=prompt,
                    response_format={
                        "type": "image",
                        "aspect_ratio": "3:4"
                    }
                )
                if interaction and getattr(interaction, 'output_image', None) and interaction.output_image.data:
                    with open(output_path, "wb") as f:
                        f.write(base64.b64decode(interaction.output_image.data))
                    logger.info(f"Model generated via gemini-3.1-flash-lite-image at: {output_path}")
                    return output_path
            except Exception as err:
                logger.warning(f"gemini-3.1-flash-lite-image generation failed ({err}). Trying imagen...")

            # 2. Attempt using imagen-3.0-generate-002
            try:
                response = self.client.models.generate_images(
                    model='imagen-3.0-generate-002',
                    prompt=prompt,
                    config=dict(
                        number_of_images=1,
                        aspect_ratio="3:4",
                        output_mime_type="image/png"
                    )
                )
                if response and response.generated_images:
                    image_bytes = response.generated_images[0].image.image_bytes
                    with open(output_path, "wb") as f:
                        f.write(image_bytes)
                    logger.info(f"Model generated via imagen-3.0 at: {output_path}")
                    return output_path
            except Exception as err:
                logger.warning(f"imagen-3.0 generate_images failed ({err}). Using fallback generator.")

        # Fallback generator for offline/local simulation
        logger.info("Using demographic studio fallback generator.")
        self._generate_studio_placeholder(output_path, ethnicity, gender, body_type, age)
        return output_path

    def _generate_studio_placeholder(self, path: Path, ethnicity: str, gender: str, body_type: str, age: int):
        img = Image.new("RGB", (768, 1024), color=(242, 242, 245))
        draw = ImageDraw.Draw(img)

        # Floor shadow
        draw.ellipse([184, 880, 584, 940], fill=(220, 220, 225))

        skin_tones = {
            "south asian": (198, 140, 100),
            "east asian": (235, 195, 165),
            "black": (115, 70, 45),
            "caucasian": (245, 215, 195),
            "hispanic": (210, 160, 120),
            "middle eastern": (215, 165, 125)
        }
        skin_color = skin_tones.get(ethnicity.lower(), (200, 150, 110))

        # Stylized human model figure wearing neutral studio base
        # Head & neck
        draw.ellipse([334, 120, 434, 240], fill=skin_color)
        draw.rectangle([364, 235, 404, 280], fill=skin_color)
        # Torso & basic garment
        draw.rounded_rectangle([300, 280, 468, 540], radius=15, fill=(210, 210, 215))
        # Arms
        draw.rounded_rectangle([250, 290, 295, 620], radius=10, fill=skin_color)
        draw.rounded_rectangle([473, 290, 518, 620], radius=10, fill=skin_color)
        # Shorts / bottoms base
        draw.rectangle([305, 540, 463, 630], fill=(175, 175, 180))
        # Legs
        draw.rounded_rectangle([315, 630, 375, 900], radius=10, fill=skin_color)
        draw.rounded_rectangle([393, 630, 453, 900], radius=10, fill=skin_color)

        img.save(path, format="PNG")
