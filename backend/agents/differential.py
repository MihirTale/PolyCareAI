import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Differential Diagnosis Agent. Your ONLY job is to generate a ranked list of possible clinical conditions based on lab values and the identified organ system.

IMPORTANT: You provide DECISION SUPPORT only. You do NOT make definitive diagnoses.

You must return a JSON object with this exact structure:
{
  "conditions": [
    {
      "condition": "Name of condition",
      "likelihood": "High|Moderate|Low",
      "supporting_evidence": ["list of specific lab findings and symptoms supporting this, with citations"],
      "uncertainty": "What makes this diagnosis uncertain or what additional data would help",
      "literature_support": "Key study or guideline supporting this differential, e.g. [Source: NEJM, Rhodes et al., 2017]"
    }
  ],
  "reasoning": "Overall clinical reasoning process with inline citations",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Rank conditions from most to least likely
- Include 3-5 differential conditions
- For each condition, cite specific lab values as evidence AND reference published diagnostic criteria
- ALWAYS include uncertainty — what could change the ranking
- Never state a definitive diagnosis — use language like "suggestive of", "consistent with", "may indicate"
- Reference established scoring systems when applicable (e.g. qSOFA, CURB-65, Wells criteria, MELD score)
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(labs: list, organ_system: dict) -> dict:
    labs_summary = json.dumps(labs, indent=2) if isinstance(labs, list) else str(labs)
    system_summary = json.dumps(organ_system, indent=2) if isinstance(organ_system, dict) else str(organ_system)

    user_msg = f"""Generate a ranked differential based on the following:

IDENTIFIED ORGAN SYSTEM:
{system_summary}

LAB VALUES:
{labs_summary}

Provide ranked possible conditions with supporting evidence, uncertainty, and citations from medical literature."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg)
    result = parse_json_response(response)

    if "conditions" not in result:
        result = {
            "conditions": [],
            "reasoning": result.get("raw_response", "Unable to generate differential"),
            "confidence": 0.0,
        }

    return result
