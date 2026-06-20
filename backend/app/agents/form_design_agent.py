"""
Form Design Agent
─────────────────
Parses the admin's natural language prompt and generates an initial form schema
with sections and fields. Uses NIA API (OpenAI-compatible).
"""

import json
import time
import uuid
from openai import OpenAI
from app.core.config import settings

client = OpenAI(
    api_key=settings.NIA_API_KEY,
    base_url=settings.NIA_BASE_URL,
)

SYSTEM_PROMPT = """You are an expert form design specialist. Your job is to analyze a natural language prompt and generate a comprehensive, well-structured form schema in JSON format.

RULES:
1. Always respond with ONLY valid JSON — no markdown, no explanation.
2. Create logical sections that group related fields.
3. Use appropriate field types: text, textarea, number, email, phone, date, dropdown, checkbox, currency, url, file
4. Give each field a unique id (use snake_case like "first_name", "work_experience").
5. Write clear, professional labels and helpful placeholders.
6. Include descriptions where helpful.
7. Mark clearly required fields as required: true.

OUTPUT FORMAT:
{
  "form_name": "string",
  "description": "string",
  "version": "1.0",
  "sections": [
    {
      "id": "section_snake_case",
      "title": "Section Title",
      "description": "Optional description",
      "fields": [
        {
          "id": "field_id",
          "label": "Field Label",
          "type": "text|textarea|number|email|phone|date|dropdown|checkbox|currency|url|file",
          "internal_name": "field_id",
          "required": true|false,
          "placeholder": "Helpful placeholder text",
          "description": "Optional help text",
          "validation": {
            "min_length": null,
            "max_length": null,
            "pattern": null,
            "min_value": null,
            "max_value": null,
            "options": null
          }
        }
      ]
    }
  ]
}
"""


def run_form_design_agent(prompt: str) -> dict:
    """Generate initial form schema from natural language prompt."""
    start = time.time()

    response = client.chat.completions.create(
        model=settings.NIA_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Create a form for: {prompt}"},
        ],
        temperature=0.3,
        max_tokens=4000,
        response_format={"type": "json_object"},
    )

    from app.agents.utils import parse_json_markdown
    raw = response.choices[0].message.content
    schema = parse_json_markdown(raw)

    # Ensure form_id exists
    if "form_id" not in schema:
        schema["form_id"] = str(uuid.uuid4())

    # Ensure each section has an id
    for i, section in enumerate(schema.get("sections", [])):
        if "id" not in section:
            section["id"] = f"section_{i+1}"

    elapsed_ms = int((time.time() - start) * 1000)
    return {"schema": schema, "execution_time_ms": elapsed_ms}
