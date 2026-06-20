import json
import re


def _normalize_json_like(raw: str) -> str:
    """Normalize JSON-like text into valid JSON before parsing."""
    text = raw.strip()

    # Remove markdown fences
    if text.startswith("```"):
        lines = text.split("\n")
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()

    # Extract first JSON object if surrounding text exists
    if not text.startswith("{"):
        json_start = text.find("{")
        json_end = text.rfind("}")
        if json_start != -1 and json_end != -1 and json_end > json_start:
            text = text[json_start:json_end + 1]

    # Remove JavaScript-style comments
    text = re.sub(r"//.*?$", "", text, flags=re.MULTILINE)
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.DOTALL)

    # Quote unquoted object keys
    text = re.sub(r"(?<![\"\\])([a-zA-Z_][a-zA-Z0-9_]*)\s*:(?=\s*[^\n])", r'"\1":', text)

    # Replace single-quoted strings with double quotes
    text = re.sub(r"(?<!\\)'([^'\\]*(?:\\.[^'\\]*)*)'", r'"\1"', text)

    # Normalize Python booleans / None to JSON
    text = re.sub(r"\bNone\b", "null", text)
    text = re.sub(r"\bTrue\b", "true", text)
    text = re.sub(r"\bFalse\b", "false", text)

    # Remove trailing commas before closing brackets/braces
    text = re.sub(r",\s*([}\]])", r"\1", text)

    return text


def parse_json_markdown(raw: str) -> dict:
    """Clean and parse JSON from a raw LLM output string.

    This helper strips markdown code fences, extracts the first JSON object,
    normalizes common non-standard JSON forms, and raises a readable error.
    """
    if isinstance(raw, dict):
        return raw

    cleaned = _normalize_json_like(raw)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        # Fallback: try to decode the first JSON object within the text
        try:
            decoder = json.JSONDecoder()
            obj, _ = decoder.raw_decode(cleaned)
            return obj
        except json.JSONDecodeError:
            snippet = cleaned[:1024] + ("..." if len(cleaned) > 1024 else "")
            raise ValueError(
                f"Failed to parse JSON from agent output: {exc.msg} (line {exc.lineno} col {exc.colno})\n"
                f"Normalized output snippet:\n{snippet}"
            ) from exc
