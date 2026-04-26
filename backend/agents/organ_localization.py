import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are an Organ Localization Agent. Your ONLY job is to determine which organ system(s) are most likely affected based on lab values and clinical symptoms.

You must return a JSON object with this exact structure:
{
  "primary_system": "e.g. Urinary, GI, Respiratory, Cardiovascular, Hepatic, Hematologic, Renal, Neurological, Endocrine, Musculoskeletal, Systemic/Sepsis",
  "secondary_systems": ["other possibly involved systems"],
  "reasoning": "Step-by-step explanation with inline citations, e.g. Elevated WBC >12 suggests infection [Source: Harrison's Principles of Internal Medicine, 2022]",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Consider ALL provided lab values and their abnormalities
- Cross-reference symptoms with lab patterns using established diagnostic criteria
- Identify the PRIMARY system first, then any secondary involvement
- Explain your reasoning clearly, referencing specific lab values AND citing medical literature
- Confidence should reflect how clearly the data points to a specific system
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(labs: list, symptoms: str) -> dict:
    labs_summary = json.dumps(labs, indent=2) if isinstance(labs, list) else str(labs)

    user_msg = f"""Based on the following clinical data, determine the affected organ system(s):

SYMPTOMS: {symptoms}

LAB VALUES:
{labs_summary}

Identify the primary and secondary organ systems involved."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "primary_system" not in result:
        result = {
            "primary_system": "Unknown",
            "secondary_systems": [],
            "reasoning": result.get("raw_response", "Unable to determine"),
            "confidence": 0.0,
        }

    return result
