"""
Validation Agent
────────────────
Takes the initial form schema and enhances every field with appropriate
validation rules, required flags, patterns, and constraints.
Uses NIA API (OpenAI-compatible).
"""

import json
import time
from openai import OpenAI
from app.core.config import settings

client = OpenAI(
    api_key=settings.NIA_API_KEY,
    base_url=settings.NIA_BASE_URL,
)

SYSTEM_PROMPT = """You are a form validation expert. You receive a form schema and enhance each field with appropriate validation rules.

VALIDATION RULES TO APPLY:
- email fields: add pattern for valid email format
- phone fields: add pattern like "^[+]?[0-9\\s\\-()]{7,15}$", max_length: 20
- text fields: add reasonable min_length (if required) and max_length
- textarea fields: add max_length (e.g., 2000)
- number/currency fields: add min_value and max_value where logical
- url fields: add pattern for URL validation
- date fields: add min_date/max_date where logical
- dropdown/checkbox: ensure options array is populated with logical choices
- file fields: no extra validation needed

RULES:
1. Return ONLY the complete enhanced schema as valid JSON (same structure as input).
2. Do NOT remove or rename any fields.
3. Keep all existing field properties intact — only enhance validation objects.
4. For dropdown and checkbox types, always provide a meaningful "options" array.
5. Be smart — a "salary" field should have min_value: 0, a "birth_date" should have a reasonable max_date.
"""


def run_validation_agent(schema: dict) -> dict:
    """Enhance form schema with validation rules."""
    start = time.time()

    response = client.chat.completions.create(
        model=settings.NIA_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Enhance validation rules for this form schema:\n{json.dumps(schema, indent=2)}",
            },
        ],
        temperature=0.2,
        max_tokens=4000,
        response_format={"type": "json_object"},
    )

    from app.agents.utils import parse_json_markdown
    raw = response.choices[0].message.content
    enhanced_schema = parse_json_markdown(raw)
    elapsed_ms = int((time.time() - start) * 1000)
    return {"schema": enhanced_schema, "execution_time_ms": elapsed_ms}
