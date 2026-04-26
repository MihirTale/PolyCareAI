import os
import json
import logging
import time
import httpx
from google import genai
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"))

logger = logging.getLogger("polycare.agents")

# ---------------------------------------------------------------------------
# Google Gemini client (primary LLM)
# ---------------------------------------------------------------------------
_gemini_client = None

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


def get_gemini_client():
    global _gemini_client
    if _gemini_client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set in backend/.env")
        _gemini_client = genai.Client(api_key=api_key)
    return _gemini_client


def call_gemini(system_prompt: str, user_message: str, max_tokens: int = 2048) -> str:
    client = get_gemini_client()
    last_err = None
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=GEMINI_MODEL,
                contents=user_message,
                config={
                    "system_instruction": system_prompt + "\n\nIMPORTANT: Return ONLY valid JSON. No markdown, no backticks, no extra text.",
                    "max_output_tokens": max_tokens,
                    "temperature": 0.3,
                },
            )
            return response.text
        except Exception as e:
            last_err = e
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                wait = 2 ** attempt
                logger.info("Gemini rate-limited, retrying in %ds (attempt %d/3)", wait, attempt + 1)
                time.sleep(wait)
            else:
                raise
    raise last_err


# ---------------------------------------------------------------------------
# ASI Agentverse — MedGemma chat integration
# ---------------------------------------------------------------------------
MEDGEMMA_ADDRESS = "agent1qwgxfxnk5v2l8a92fygjwjxg7uu32hec6d0cggjjs4gkwr9p5a4v76alve6"
AGENTVERSE_API_URL = os.getenv(
    "AGENTVERSE_API_URL",
    "https://agentverse.ai/v1beta1/engine/chat/completions",
)
AGENTVERSE_API_TOKEN = os.getenv("AGENTVERSE_API_TOKEN", "")


def call_medgemma(prompt: str, timeout: float = 30.0):
    """Send a clinical prompt to the ASI Agentverse MedGemma-4b-it agent.

    Returns the model's text response, or *None* if the call fails so the
    caller can fall back to Gemini.
    """
    token = AGENTVERSE_API_TOKEN
    if not token:
        logger.info("AGENTVERSE_API_TOKEN not set — using Gemini fallback")
        return None

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    # Try the chat completions endpoint
    payload = {
        "agent_address": MEDGEMMA_ADDRESS,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 2048,
    }

    try:
        with httpx.Client(timeout=timeout) as client:
            resp = client.post(AGENTVERSE_API_URL, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            logger.info("MedGemma responded successfully")
            # Handle common Agentverse response shapes
            if "choices" in data:
                return data["choices"][0]["message"]["content"]
            if "response" in data:
                return data["response"]
            if "message" in data:
                return data["message"]
            if "content" in data:
                return data["content"]
            return json.dumps(data)
    except Exception as exc:
        logger.info("MedGemma unavailable (%s) — using Gemini fallback", type(exc).__name__)
        return None


def call_medgemma_or_gemini(
    system_prompt: str, user_message: str, max_tokens: int = 2048
) -> str:
    """Try MedGemma first (medical-specialised); fall back to Gemini."""
    combined = f"{system_prompt}\n\n{user_message}"
    result = call_medgemma(combined)
    if result is not None:
        return result
    return call_gemini(system_prompt, user_message, max_tokens)


# ---------------------------------------------------------------------------
# Shared citation instruction appended to medical agent prompts
# ---------------------------------------------------------------------------
CITATION_INSTRUCTION = """
CITATION REQUIREMENTS — you MUST follow these for every response:
- Ground your reasoning in published medical literature, clinical guidelines, or established diagnostic criteria.
- For EVERY major clinical claim, include a short inline citation in the format:
  [Source: <guideline/study name>, <year>]
  Examples:
    [Source: Surviving Sepsis Campaign Guidelines, 2021]
    [Source: Harrison's Principles of Internal Medicine, 2022]
    [Source: NEJM, Rhodes et al., 2017]
    [Source: ADA Standards of Medical Care, 2024]
- Place citations immediately after the claim they support.
- If no specific source is available, cite the clinical principle, e.g. [Source: Standard clinical reference ranges]
- Include a "citations" array in your JSON output listing all unique sources used:
  "citations": [
    {"source": "Surviving Sepsis Campaign Guidelines", "year": "2021", "relevance": "Sepsis diagnostic criteria and management"},
    {"source": "Harrison's Principles of Internal Medicine", "year": "2022", "relevance": "Reference ranges and differential diagnosis"}
  ]
"""


# ---------------------------------------------------------------------------
# JSON response parser (shared)
# ---------------------------------------------------------------------------
def parse_json_response(text: str) -> dict:
    if not text:
        return {"error": "Empty response"}
    text = text.strip()
    # Strip markdown code fences
    if text.startswith("```json"):
        text = text[7:]
    if text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()

    try:
        result = json.loads(text)
        # Handle double-encoded JSON strings
        if isinstance(result, str):
            result = json.loads(result)
        return result
    except (json.JSONDecodeError, TypeError):
        pass

    # Extract JSON object from surrounding text
    start = text.find("{")
    end = text.rfind("}") + 1
    if start != -1 and end > start:
        try:
            return json.loads(text[start:end])
        except json.JSONDecodeError:
            pass
    start = text.find("[")
    end = text.rfind("]") + 1
    if start != -1 and end > start:
        try:
            return {"data": json.loads(text[start:end])}
        except json.JSONDecodeError:
            pass
    return {"raw_response": text}
