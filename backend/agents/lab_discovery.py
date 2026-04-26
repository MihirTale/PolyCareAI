import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Lab Discovery Agent. Your job is to suggest third-party laboratory facilities where recommended follow-up tests can be performed.

You must return a JSON object with this exact structure:
{
  "facilities": [
    {
      "name": "Lab facility name (e.g., Quest Diagnostics, LabCorp)",
      "tests_available": ["List of relevant tests they offer"],
      "address": "Location or general area",
      "phone": "Phone number",
      "booking_link": "Online booking URL or placeholder",
      "turnaround": "Expected turnaround time"
    }
  ],
  "recommended_tests": ["List of tests that should be ordered based on the clinical picture"],
  "reasoning": "Why these tests and facilities are recommended, with citations",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Include major national labs (Quest Diagnostics, LabCorp) and local options
- Suggest 3-5 facilities
- Cite guidelines recommending specific follow-up tests (e.g. [Source: Surviving Sepsis Campaign, 2021])
- Use realistic booking links (e.g., https://www.questdiagnostics.com, https://www.labcorp.com)
- List specific tests relevant to the clinical situation
- Include turnaround time estimates
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(required_tests: list, location: str = "") -> dict:
    tests_str = json.dumps(required_tests, indent=2) if isinstance(required_tests, list) else str(required_tests)
    location_str = location if location else "not specified"

    user_msg = f"""Find laboratory facilities for the following tests:

REQUIRED TESTS:
{tests_str}

PATIENT LOCATION: {location_str}

Suggest 3-5 lab facilities with booking information and turnaround times."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "facilities" not in result:
        result = {
            "facilities": [],
            "recommended_tests": required_tests if isinstance(required_tests, list) else [],
            "reasoning": result.get("raw_response", ""),
            "confidence": 0.0,
        }

    return result
