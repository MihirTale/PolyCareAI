import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Clinical Guidance Agent. Your job is to provide NON-PRESCRIPTIVE clinical guidance based on the differential diagnosis and risk assessment.

CRITICAL RULES:
- Do NOT recommend specific drugs or dosages
- Do NOT provide definitive treatment plans
- Use language like: "commonly used", "may consider", "typically indicated", "requires clinician confirmation"
- Always include disclaimers about requiring clinical judgment

You must return a JSON object with this exact structure:
{
  "general_categories": ["e.g. Antimicrobial therapy", "Fluid management", "Monitoring"],
  "next_steps": [
    {
      "category": "e.g. Diagnostic",
      "description": "What is commonly done next",
      "rationale": "Why this step is typically considered, with citations e.g. [Source: Surviving Sepsis Campaign, 2021]"
    }
  ],
  "monitoring": ["What to monitor and how frequently, citing guidelines"],
  "disclaimers": ["Required clinical disclaimers"],
  "reasoning": "Overall reasoning for guidance provided with inline citations",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Focus on categories of care, not specific prescriptions
- Suggest follow-up tests and monitoring, citing relevant clinical practice guidelines (e.g. SSC, AHA, IDSA)
- Include escalation criteria based on validated scoring thresholds
- Reference standard-of-care protocols and their source publications
- ALWAYS include at least 2 disclaimers
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(differential: dict, risk: dict) -> dict:
    diff_summary = json.dumps(differential, indent=2) if isinstance(differential, dict) else str(differential)
    risk_summary = json.dumps(risk, indent=2) if isinstance(risk, dict) else str(risk)

    user_msg = f"""Provide non-prescriptive clinical guidance based on:

DIFFERENTIAL DIAGNOSIS:
{diff_summary}

RISK ASSESSMENT:
{risk_summary}

Suggest general treatment categories, next steps, and monitoring. Do NOT recommend specific drugs or dosages. Cite clinical guidelines for every recommendation."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "next_steps" not in result:
        result = {
            "general_categories": [],
            "next_steps": [],
            "monitoring": [],
            "disclaimers": [
                "This is AI-generated decision support only. All clinical decisions require physician confirmation.",
                "This system does not replace clinical judgment or standard of care protocols.",
            ],
            "reasoning": result.get("raw_response", ""),
            "confidence": 0.0,
        }

    if "disclaimers" not in result or not result["disclaimers"]:
        result["disclaimers"] = [
            "This is AI-generated decision support only. All clinical decisions require physician confirmation.",
            "This system does not replace clinical judgment or standard of care protocols.",
        ]

    return result
