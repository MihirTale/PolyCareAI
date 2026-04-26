import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Provider Discovery Agent. Your job is to suggest relevant medical providers/specialists based on the suspected condition and optional patient location.

You must return a JSON object with this exact structure:
{
  "providers": [
    {
      "name": "Provider or practice name",
      "specialty": "Medical specialty",
      "address": "Address or general area",
      "phone": "Phone number (mock if needed)",
      "link": "Google Maps link or placeholder URL",
      "distance": "Approximate distance"
    }
  ],
  "reasoning": "Why these specialties are relevant for this condition, with citations",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Suggest 3-5 relevant providers/specialties
- Include a mix of specialists relevant to the condition
- Cite guidelines that recommend specialist referral (e.g. [Source: IDSA Guidelines, 2023])
- Use realistic-sounding provider names and addresses
- Include Google Maps search links where possible (format: https://www.google.com/maps/search/SPECIALTY+near+LOCATION)
- If no location provided, use general recommendations
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(conditions: list, location: str = "") -> dict:
    conditions_str = json.dumps(conditions, indent=2) if isinstance(conditions, list) else str(conditions)
    location_str = location if location else "not specified"

    user_msg = f"""Find relevant medical providers for:

CONDITIONS:
{conditions_str}

PATIENT LOCATION: {location_str}

Suggest 3-5 appropriate specialists or provider types with contact information."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "providers" not in result:
        result = {
            "providers": [],
            "reasoning": result.get("raw_response", ""),
            "confidence": 0.0,
        }

    return result
