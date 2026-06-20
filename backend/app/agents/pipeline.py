"""
Agent Pipeline Orchestrator
────────────────────────────
Runs the 4 ADK-style agents in sequence:
  1. FormDesignAgent   → initial schema
  2. ValidationAgent   → add validation rules
  3. UXOptimizationAgent → improve UX
  4. RecommendationAgent → suggest missing fields
"""

import time
from typing import List
from app.agents.form_design_agent import run_form_design_agent
from app.agents.validation_agent import run_validation_agent
from app.agents.ux_optimization_agent import run_ux_optimization_agent
from app.agents.recommendation_agent import run_recommendation_agent


def run_agent_pipeline(prompt: str, context: str = "") -> dict:
    """
    Execute all 4 agents sequentially and return the final schema
    along with per-agent results for frontend visualization.
    """
    pipeline_start = time.time()
    agent_results = []
    current_schema = None

    # ── Agent 1: Form Design ──────────────────────────────────────────────────
    try:
        result = run_form_design_agent(prompt)
        current_schema = result["schema"]
        agent_results.append({
            "agent_name": "Form Design Agent",
            "status": "completed",
            "output": {"sections_created": len(current_schema.get("sections", []))},
            "execution_time_ms": result["execution_time_ms"],
        })
    except Exception as e:
        agent_results.append({
            "agent_name": "Form Design Agent",
            "status": "error",
            "output": None,
            "error": str(e),
            "execution_time_ms": 0,
        })
        # Return early — can't proceed without initial schema
        return {
            "schema": None,
            "agent_results": agent_results,
            "total_time_ms": int((time.time() - pipeline_start) * 1000),
        }

    # ── Agent 2: Validation ───────────────────────────────────────────────────
    try:
        result = run_validation_agent(current_schema)
        current_schema = result["schema"]
        field_count = sum(len(s.get("fields", [])) for s in current_schema.get("sections", []))
        agent_results.append({
            "agent_name": "Validation Agent",
            "status": "completed",
            "output": {"fields_enhanced": field_count},
            "execution_time_ms": result["execution_time_ms"],
        })
    except Exception as e:
        agent_results.append({
            "agent_name": "Validation Agent",
            "status": "error",
            "output": None,
            "error": str(e),
            "execution_time_ms": 0,
        })

    # ── Agent 3: UX Optimization ──────────────────────────────────────────────
    try:
        result = run_ux_optimization_agent(current_schema)
        current_schema = result["schema"]
        agent_results.append({
            "agent_name": "UX Optimization Agent",
            "status": "completed",
            "output": {"sections_optimized": len(current_schema.get("sections", []))},
            "execution_time_ms": result["execution_time_ms"],
        })
    except Exception as e:
        agent_results.append({
            "agent_name": "UX Optimization Agent",
            "status": "error",
            "output": None,
            "error": str(e),
            "execution_time_ms": 0,
        })

    # ── Agent 4: Recommendations ──────────────────────────────────────────────
    recommendations = []
    try:
        result = run_recommendation_agent(current_schema, context)
        recommendations = result["recommendations"]
        agent_results.append({
            "agent_name": "Recommendation Agent",
            "status": "completed",
            "output": {"recommendations_count": len(recommendations)},
            "execution_time_ms": result["execution_time_ms"],
        })
    except Exception as e:
        agent_results.append({
            "agent_name": "Recommendation Agent",
            "status": "error",
            "output": None,
            "error": str(e),
            "execution_time_ms": 0,
        })

    total_ms = int((time.time() - pipeline_start) * 1000)

    return {
        "schema": current_schema,
        "recommendations": recommendations,
        "agent_results": agent_results,
        "total_time_ms": total_ms,
    }
