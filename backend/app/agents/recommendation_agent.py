"""
Recommendation Agent
─────────────────────
Analyzes the optimized form schema and suggests additional fields that are
commonly missed but would improve the form's completeness.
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

SYSTEM_PROMPT = """You are a form completeness expert. You analyze a form schema and recommend additional fields that are commonly needed but missing.

RECOMMENDATION GUIDELINES:
- For job applications: LinkedIn URL, GitHub URL, Portfolio URL, Certifications, Languages, Notice Period, References
- For medical forms: Emergency Contact, Insurance Provider, Policy Number, Allergies, Current Medications
- For vendor forms: Tax ID, Bank Details, Compliance Documents, Years in Business
- For onboarding forms: Department, Manager Name, Start Date, Equipment Needs, Remote/Onsite preference
- For customer forms: Account Type, Industry, Company Size, How Did You Hear About Us

OUTPUT FORMAT (return ONLY this JSON):
{
  "recommendations": [
    {
      "field": {
        "id": "field_id",
        "label": "Field Label",
        "type": "text|email|phone|url|date|dropdown|checkbox|textarea|file",
        "internal_name": "field_id",
        "required": false,
        "placeholder": "Helpful placeholder",
        "description": "Why this field matters",
        "validation": {
          "min_length": null,
          "max_length": null,
          "pattern": null,
          "min_value": null,
          "max_value": null,
          "options": null
        }
      },
      "reason": "Why this field would improve the form",
      "priority": "high|medium|low"
    }
  ]
}

RULES:
1. Suggest 3–8 relevant fields.
2. Only suggest fields NOT already in the schema.
3. Prioritize fields by importance (high = almost always needed, low = nice to have).
4. Return ONLY valid JSON.
"""


def run_recommendation_agent(schema: dict, context: str = "") -> dict:
    """Suggest missing fields for the form."""
    start = time.time()

    existing_fields = []
    for section in schema.get("sections", []):
        for field in section.get("fields", []):
            existing_fields.append(field.get("label", ""))

    user_message = f"""Form: {schema.get('form_name', 'Unknown Form')}
Context: {context or 'No additional context'}
Existing fields: {', '.join(existing_fields)}

Recommend additional fields for this form:
{json.dumps(schema, indent=2)}"""

    response = client.chat.completions.create(
        model=settings.NIA_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        temperature=0.4,
        max_tokens=3000,
        response_format={"type": "json_object"},
    )

    from app.agents.utils import parse_json_markdown
    raw = response.choices[0].message.content
    recommendations = parse_json_markdown(raw)
    elapsed_ms = int((time.time() - start) * 1000)
    return {"recommendations": recommendations.get("recommendations", []), "execution_time_ms": elapsed_ms}
