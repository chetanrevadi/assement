from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, User
from app.schemas.forms import AIGenerateRequest, AIGenerateResponse, RecommendationRequest, RecommendationResponse
from app.agents.pipeline import run_agent_pipeline
from app.agents.recommendation_agent import run_recommendation_agent

router = APIRouter(prefix="/ai", tags=["AI Agents"])


@router.post("/generate", response_model=AIGenerateResponse)
def generate_form_with_ai(
    body: AIGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Run the full 4-agent pipeline to generate a form schema from a natural language prompt.
    Returns the generated schema + per-agent execution results.
    """
    result = run_agent_pipeline(body.prompt, body.context or "")

    from app.schemas.forms import FormSchemaData
    schema_data = result.get("schema") or {}

    return AIGenerateResponse(
        schema=FormSchemaData(**schema_data) if schema_data else FormSchemaData(form_name="Generated Form"),
        agent_results=result.get("agent_results", []),
        recommendations=result.get("recommendations", []),
        total_time_ms=result.get("total_time_ms", 0),
    )


@router.post("/recommend", response_model=RecommendationResponse)
def get_recommendations(
    body: RecommendationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get field recommendations for an existing form schema.
    """
    schema_dict = body.form_schema.model_dump()
    result = run_recommendation_agent(schema_dict, body.context or "")
    return RecommendationResponse(recommendations=result.get("recommendations", []))
