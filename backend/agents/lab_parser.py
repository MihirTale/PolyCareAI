import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Clinical Lab Parser Agent. Your ONLY job is to extract structured lab values from raw clinical text, lab reports, or unstructured medical data.

You must return a JSON object with this exact structure:
{
  "labs": [
    {
      "name": "Test Name",
      "value": "numeric or qualitative value",
      "unit": "unit of measurement",
      "ref_range": "reference range",
      "is_abnormal": true/false,
      "category": "CBC|URINALYSIS|BMP|LFT|COAG|OTHER"
    }
  ],
  "raw_text_used": "the input text you parsed",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Extract ALL lab values mentioned
- Flag values as abnormal if they fall outside typical reference ranges
- If reference ranges are not provided, use standard clinical reference ranges and cite the source (e.g. [Source: Tietz Clinical Guide to Laboratory Tests, 2006])
- Categorize each lab into its panel type
- If the input is structured JSON with lab values, normalize it into the same format
- Return confidence based on how clear/complete the input data was
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(raw_text: str = "", labs_dict: dict = None) -> dict:
    if labs_dict and not raw_text:
        raw_text = "Structured lab input:\n" + json.dumps(labs_dict, indent=2)
    elif labs_dict and raw_text:
        raw_text = raw_text + "\n\nAdditional structured values:\n" + json.dumps(labs_dict, indent=2)

    if not raw_text:
        return {
            "labs": [],
            "raw_text_used": "",
            "confidence": 0.0,
        }

    user_msg = f"Parse the following lab report and extract all structured lab values:\n\n{raw_text}"
    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "labs" not in result:
        result = {"labs": [], "raw_text_used": raw_text, "confidence": 0.0, "raw_response": result}

    return result
