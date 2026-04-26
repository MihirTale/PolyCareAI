import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Clinical Risk Assessment Agent. Your ONLY job is to evaluate the urgency level of a patient's condition based on lab values and differential diagnosis.

You must return a JSON object with this exact structure:
{
  "urgency": "stable|attention|urgent",
  "explanation": "Clear explanation with citations, e.g. Lactate >2 mmol/L meets sepsis-3 criteria [Source: Singer et al., JAMA, 2016]",
  "key_factors": ["list of specific findings driving the risk assessment"],
  "scoring_systems": "Applicable scoring systems used, e.g. qSOFA score 2/3 [Source: Seymour et al., JAMA, 2016]",
  "reasoning": "Detailed clinical reasoning for the risk level with inline citations",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Urgency Levels:
- "stable": Routine monitoring, no immediate concern
- "attention": Needs physician review, potentially developing situation
- "urgent": Requires immediate clinical attention, critical values present

Rules:
- Consider critical lab thresholds (e.g., WBC > 15, lactate > 2.0, platelets < 50) and cite the clinical guideline defining each threshold
- Apply validated scoring systems: qSOFA, SOFA, SIRS, NEWS2, MEWS, CURB-65 where applicable, citing the original publications
- Factor in the severity of the top differential diagnoses
- Look for signs of systemic involvement (sepsis criteria, organ dysfunction)
- Explain your reasoning clearly with specific values and literature support
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(labs: list, differential: dict) -> dict:
    labs_summary = json.dumps(labs, indent=2) if isinstance(labs, list) else str(labs)
    diff_summary = json.dumps(differential, indent=2) if isinstance(differential, dict) else str(differential)

    user_msg = f"""Assess the clinical risk and urgency level:

LAB VALUES:
{labs_summary}

DIFFERENTIAL DIAGNOSIS:
{diff_summary}

Determine urgency level (stable/attention/urgent) with explanation. Apply validated scoring systems and cite clinical guidelines."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "urgency" not in result:
        result = {
            "urgency": "attention",
            "explanation": "Unable to fully assess risk — recommend physician review",
            "key_factors": [],
            "reasoning": result.get("raw_response", ""),
            "confidence": 0.0,
        }

    return result
