import json
from .base import call_medgemma_or_gemini, parse_json_response, CITATION_INSTRUCTION

SYSTEM_PROMPT = """You are a Clinical Communication Agent. Your job is to synthesize all multi-agent analysis outputs into clear, role-appropriate clinical communications.

You must return a JSON object with this exact structure:
{
  "resident_message": "Detailed clinical message for the resident, including all relevant findings, lab values, differential, risk level, and recommended next steps. Written in clinical note format.",
  "attending_summary": "Concise executive summary for the attending physician, highlighting the most critical findings and urgency level. Brief and actionable.",
  "key_findings": ["Bullet-point list of the most important findings"],
  "reasoning": "How the communication was structured and why",
  "confidence": 0.0-1.0,
  "citations": [{"source": "...", "year": "...", "relevance": "..."}]
}

Rules:
- Resident message should be thorough and educational
- Attending summary should be brief (3-5 sentences) and highlight critical items
- Include specific lab values in both messages
- Mention urgency level prominently
- Preserve and forward any inline citations [Source: ...] from upstream agent outputs into the messages
- Include disclaimers that this is AI-assisted and requires clinical confirmation
- Do NOT include specific drug recommendations
- ONLY return valid JSON, no other text
""" + CITATION_INSTRUCTION


def run(all_outputs: dict) -> dict:
    summary = json.dumps(all_outputs, indent=2)

    user_msg = f"""Synthesize the following multi-agent clinical analysis into role-appropriate communications:

COMPLETE ANALYSIS:
{summary}

Generate:
1. A detailed resident message (clinical note format)
2. A concise attending summary (executive brief)
3. Key findings bullet points

Include appropriate disclaimers about AI-assisted analysis."""

    response = call_medgemma_or_gemini(SYSTEM_PROMPT, user_msg, max_tokens=3000)
    result = parse_json_response(response)

    if "resident_message" not in result:
        result = {
            "resident_message": result.get("raw_response", "Unable to generate communication"),
            "attending_summary": "Review required — AI communication generation incomplete",
            "key_findings": [],
            "reasoning": "",
            "confidence": 0.0,
        }

    return result
