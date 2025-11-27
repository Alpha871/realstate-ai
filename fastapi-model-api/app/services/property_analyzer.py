from transformers import AutoProcessor, LlavaForConditionalGeneration, GenerationConfig
from PIL import Image
import torch
import io
import json
import re

MODEL_ID = "llava-hf/llava-v1.6-mistral-7b-hf"

# Device selection
if torch.cuda.is_available():
    device = "cuda"
elif torch.backends.mps.is_available():
    device = "mps"
else:
    device = "cpu"

# Lazy-loaded globals
model = None
processor = None


def load_model():
    """Load the model and processor once (lazy initialization)."""
    global model, processor

    if model is None:
        print(f"🚀 Loading model on device: {device}")
        try:
            model = LlavaForConditionalGeneration.from_pretrained(
                MODEL_ID,
                torch_dtype=torch.float16 if device != "cpu" else torch.float32,
                low_cpu_mem_usage=True,
            ).to(device)

            processor = AutoProcessor.from_pretrained(MODEL_ID)
            print(f"✅ Model loaded successfully on {device}")

        except Exception as e:
            print(f"❌ Model loading failed: {e}")
            raise

    return model, processor


def extract_json_from_text(text: str) -> dict:
    """
    Extract and parse JSON from model output with multiple fallback strategies.
    """
    # Strategy 1: Remove markdown code blocks
    cleaned_text = text.strip()
    cleaned_text = re.sub(r'```json\s*', '', cleaned_text, flags=re.IGNORECASE)
    cleaned_text = re.sub(r'```\s*', '', cleaned_text)
    cleaned_text = cleaned_text.strip()

    # Strategy 2: Try to parse the cleaned text directly
    try:
        data = json.loads(cleaned_text)
        print(f"✅ Successfully parsed JSON directly")
        return data
    except json.JSONDecodeError:
        pass

    # Strategy 3: Find JSON object with regex
    json_match = re.search(
        r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', cleaned_text, re.DOTALL
    )
    if json_match:
        json_str = json_match.group(0)
        try:
            # Clean common JSON issues
            json_str = json_str.replace("'", '"')  # Replace single quotes
            # Remove trailing commas
            json_str = re.sub(r',(\s*[}\]])', r'\1', json_str)
            data = json.loads(json_str)
            print(f"✅ Successfully parsed JSON with regex extraction")
            return data
        except json.JSONDecodeError as je:
            print(f"⚠️ JSON parse error: {je}")

    # Strategy 4: Extract field by field with regex
    print("⚠️ Falling back to field-by-field extraction")
    condition_match = re.search(
        r'"condition"\s*:\s*"([^"]+)"', text, re.IGNORECASE
    )
    damages_match = re.search(
        r'"damages"\s*:\s*\[(.*?)\]', text, re.DOTALL | re.IGNORECASE
    )
    cost_match = re.search(
        r'"estimated_cost_eur"\s*:\s*([\d.]+)', text, re.IGNORECASE
    )
    repairs_match = re.search(
        r'"priority_repairs"\s*:\s*\[(.*?)\]', text, re.DOTALL | re.IGNORECASE
    )
    timeline_match = re.search(
        r'"timeline_weeks"\s*:\s*(\d+)', text, re.IGNORECASE
    )

    # Parse damages array
    damages = []
    if damages_match:
        damages_str = damages_match.group(1)
        damages = [
            d.strip(' "\'\n,')
            for d in re.findall(r'"([^"]+)"', damages_str)
        ]

    # Parse repairs array
    repairs = []
    if repairs_match:
        repairs_str = repairs_match.group(1)
        repairs = [
            r.strip(' "\'\n,')
            for r in re.findall(r'"([^"]+)"', repairs_str)
        ]

    return {
        "condition": condition_match.group(1).lower() if condition_match else "unknown",
        "damages": damages,
        "estimated_cost_eur": float(cost_match.group(1)) if cost_match else 0.0,
        "priority_repairs": repairs,
        "timeline_weeks": int(timeline_match.group(1)) if timeline_match else 0
    }


async def analyze_property(image_file):
    """
    Analyze a property image and return:
      - structured JSON data
      - raw text response (natural language description)
    """
    try:
        # Load model & processor
        current_model, current_processor = load_model()

        # Read image bytes
        image_bytes = await image_file.read()
        pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Resize for efficiency
        pil_image.thumbnail((336, 336), Image.Resampling.LANCZOS)

        description_prompt = (
            "Analyze this property image and provide a detailed description of its condition. "
            "Describe what you see, any damages, and what repairs might be needed."
        )

        conversation_desc = [
            {
                "role": "user",
                "content": [
                    {"type": "image"},
                    {"type": "text", "text": description_prompt}
                ]
            }
        ]

        text_prompt_desc = current_processor.apply_chat_template(
            conversation_desc,
            add_generation_prompt=True
        )

        inputs_desc = current_processor(
            text=text_prompt_desc,
            images=pil_image,
            return_tensors="pt"
        ).to(device)

        inputs_desc.pop("image_sizes", None)

        if "pixel_values" in inputs_desc:
            pixel_values = inputs_desc["pixel_values"]
            if pixel_values.dim() == 5:
                batch_size, num_images, channels, height, width = pixel_values.shape
                inputs_desc["pixel_values"] = pixel_values.reshape(
                    batch_size * num_images, channels, height, width
                )

        generation_config = GenerationConfig(
            max_new_tokens=512,
            do_sample=True,
            temperature=0.2,
            top_p=0.9,
            pad_token_id=current_processor.tokenizer.eos_token_id,
            eos_token_id=current_processor.tokenizer.eos_token_id,
        )

        with torch.no_grad():
            output_desc = current_model.generate(
                **inputs_desc,
                generation_config=generation_config,
                return_dict_in_generate=True
            )

        generated_ids_desc = output_desc.sequences[0][inputs_desc['input_ids'].shape[1]:]
        raw_description = current_processor.decode(
            generated_ids_desc, skip_special_tokens=True
        ).strip()

        print(f"🔍 Model raw description:\n{raw_description}\n")

        json_prompt = (
            "Analyze this property image. Don't be too expensive. Provide your assessment in this JSON format:\n"
            '{"condition": "excellent/good/fair/poor", '
            '"damages": ["list of damages"], '
            '"estimated_cost_eur":the estimated_cost_eur is the renovation cost in euros'
            '"priority_repairs": ["list of priority repairs"], '
            '"timeline_weeks": the timeline_weeks is the estimated duration for repairs if there is any damage need to be fixed in weeks}\n\n'
            "Return only valid JSON without any markdown or explanation."
        )

        conversation_json = [
            {
                "role": "user",
                "content": [
                    {"type": "image"},
                    {"type": "text", "text": json_prompt}
                ]
            }
        ]

        text_prompt_json = current_processor.apply_chat_template(
            conversation_json,
            add_generation_prompt=True
        )

        inputs_json = current_processor(
            text=text_prompt_json,
            images=pil_image,
            return_tensors="pt"
        ).to(device)

        inputs_json.pop("image_sizes", None)

        if "pixel_values" in inputs_json:
            pixel_values = inputs_json["pixel_values"]
            if pixel_values.dim() == 5:
                batch_size, num_images, channels, height, width = pixel_values.shape
                inputs_json["pixel_values"] = pixel_values.reshape(
                    batch_size * num_images, channels, height, width
                )

        with torch.no_grad():
            output_json = current_model.generate(
                **inputs_json,
                generation_config=generation_config,
                return_dict_in_generate=True
            )

        generated_ids_json = output_json.sequences[0][inputs_json['input_ids'].shape[1]:]
        json_text = current_processor.decode(
            generated_ids_json, skip_special_tokens=True
        ).strip()

        print(f"🔍 Model JSON output:\n{json_text}\n")

        # Extract and parse JSON
        structured = extract_json_from_text(json_text)

        # Normalize and validate
        structured = {
            "condition": str(structured.get("condition", "unknown")).lower(),
            "damages": [str(d).strip() for d in structured.get("damages", []) if d],
            "estimated_cost_eur": float(structured.get("estimated_cost_eur", 0.0)),
            "priority_repairs": [str(r).strip() for r in structured.get("priority_repairs", []) if r],
            "timeline_weeks": int(structured.get("timeline_weeks", 0))
        }

        print(f"Final structured output: {structured}\n")

        return {
            "structured": structured,
            "raw_text": raw_description
        }

    except Exception as e:
        print(f"Error in analyze_property: {e}")
        import traceback
        print(traceback.format_exc())

        # Fallback default
        return {
            "structured": {
                "condition": "unknown",
                "damages": [],
                "estimated_cost_eur": 0.0,
                "priority_repairs": [],
                "timeline_weeks": 0
            },
            "raw_text": f"Error: {str(e)}"
        }
