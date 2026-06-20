"""
UX Optimization Agent
──────────────────────
Takes the validated schema and improves the form's UX:
- Reorders fields within sections for logical flow
- Groups fields into better sections if needed
- Improves labels for clarity
- Ensures good field ordering (name before surname, phone before email, etc.)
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

SYSTEM_PROMPT = """You are a UX design expert specializing in form usability. You receive a form schema and optimize it for the best user experience.

UX IMPROVEMENTS TO MAKE:
1. FIELD ORDERING: Arrange fields in the most logical, natural order users expect
   - Personal info: First Name → Last Name → Email → Phone → Date of Birth
   - Address: Street → City → State → Country → Postal Code
   - Professional: Title → Company → Experience → Skills
   
2. SECTION GROUPING: Group related fields into clear, logical sections
   - Avoid mixing personal info with professional info
   - Keep contact info together
   
3. LABEL IMPROVEMENT: Make labels clear and professional
   - "First Name" not "firstname"
   - "Date of Birth" not "dob"
   - "LinkedIn Profile URL" not "linkedin"
   
4. PLACEHOLDER IMPROVEMENT: Make placeholders helpful
   - "e.g., John" not "Enter first name"
   - "e.g., john.doe@company.com"
   - "https://linkedin.com/in/yourprofile"

RULES:
1. Return ONLY the complete optimized schema as valid JSON.
2. Keep all field IDs, types, validation rules, and required flags UNCHANGED.
3. Only reorder, regroup, and improve labels/descriptions/placeholders.
4. Maintain all existing validation data.
"""


def run_ux_optimization_agent(schema: dict) -> dict:
    """Optimize form schema for better UX."""
    start = time.time()

    response = client.chat.completions.create(
        model=settings.NIA_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Optimize this form schema for the best user experience:\n{json.dumps(schema, indent=2)}",
            },
        ],
        temperature=0.3,
        max_tokens=4000,
        response_format={"type": "json_object"},
    )

    from app.agents.utils import parse_json_markdown
    raw = response.choices[0].message.content
    optimized_schema = parse_json_markdown(raw)
    elapsed_ms = int((time.time() - start) * 1000)
    return {"schema": optimized_schema, "execution_time_ms": elapsed_ms}
