from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from typing import List, Dict, Any
import json

from backend.schemas.resource import ResourceInput, ResourceAnalysis, ExecutiveSummary, AnalysisResponse
from backend.utils.validator import validate_csv
from backend.decision_engine.wde import (
    calculate_waste_score,
    calculate_confidence,
    calculate_priority,
    estimate_savings,
    generate_recommendation,
    generate_reasons,
    generate_executive_summary
)
from backend.reports.generator import generate_pdf_report

app = FastAPI(
    title="WasteLens AI Backend",
    description="Intelligent multi-factor digital waste analysis platform API",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the exact frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "engine": "WasteLens Decision Engine v1.0"}

@app.get("/api/demo")
def get_demo_dataset():
    """
    Returns the contents of the sample infrastructure CSV file.
    """
    import os
    # Search for sample file
    paths_to_try = [
        "sample-data/sample_infrastructure.csv",
        "../sample-data/sample_infrastructure.csv",
        "C:/Users/acer/.gemini/antigravity/scratch/wastelens-ai/sample-data/sample_infrastructure.csv",
        "./sample-data/sample_infrastructure.csv"
    ]
    for p in paths_to_try:
        if os.path.exists(p):
            try:
                with open(p, "r", encoding="utf-8") as f:
                    content = f.read()
                return {"success": True, "csv_content": content}
            except Exception as e:
                pass
                
    # Fallback default minimal CSV if not found
    fallback = (
        "resource_id,resource_name,resource_type,owner,department,environment,project_status,cpu_usage,ram_usage,storage_usage,network_usage,monthly_cost,days_idle,dependency_count,cloud_provider\n"
        "res-vm-aws-001,prod-api-server-01,VM,alex.chen@enterprise.com,Engineering,Production,Active,68.5,72.4,55.0,450.2,350.0,0,14,AWS\n"
        "res-vm-aws-002,dev-sandbox-testing,VM,bob.jones@enterprise.com,Engineering,Development,Abandoned,0.8,2.1,10.0,0.05,150.0,42,0,AWS\n"
        "res-db-aws-003,prod-postgres-main,Database,db-team@enterprise.com,Data Platform,Production,Active,45.2,80.1,75.4,1200.5,1200.0,0,32,AWS\n"
    )
    return {"success": True, "csv_content": fallback}


@app.post("/api/upload")
async def upload_infrastructure_file(file: UploadFile = File(...)):
    """
    Upload and validate infrastructure CSV dataset.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Please upload a standard CSV file."
        )
        
    try:
        contents = await file.read()
        is_valid, errors, parsed_records = validate_csv(contents)
        
        if not is_valid:
            return {
                "success": False,
                "errors": errors
            }
            
        return {
            "success": True,
            "filename": file.filename,
            "record_count": len(parsed_records),
            "data": parsed_records
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during file parsing: {str(e)}"
        )

@app.post("/api/analyze", response_model=AnalysisResponse)
def analyze_infrastructure_data(resources: List[ResourceInput]):
    """
    Processes resources through WasteLens Decision Engine and aggregates summaries.
    """
    if not resources:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No resources provided for analysis."
        )
        
    analyzed_list = []
    
    for r in resources:
        res_dict = r.dict()
        w_score = calculate_waste_score(res_dict)
        conf = calculate_confidence(res_dict, w_score)
        m_savings, a_savings = estimate_savings(res_dict, w_score)
        prio = calculate_priority(res_dict, w_score, conf, m_savings)
        rec = generate_recommendation(res_dict, w_score)
        why = generate_reasons(res_dict, w_score)
        
        analyzed_list.append({
            **res_dict,
            "waste_score": w_score,
            "priority": prio,
            "confidence": conf,
            "recommendation": rec,
            "estimated_savings": m_savings,
            "estimated_annual_savings": a_savings,
            "why_flagged": why
        })
        
    summary = generate_executive_summary(analyzed_list)
    
    return {
        "resources": analyzed_list,
        "summary": summary
    }

@app.post("/api/report")
def download_waste_report(data: Dict[str, Any]):
    """
    Endpoint receiving analyzed dashboard JSON data and returning a formatted PDF.
    """
    try:
        pdf_stream = generate_pdf_report(data)
        return StreamingResponse(
            pdf_stream,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=wastelens_ai_report.pdf"}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF report: {str(e)}"
        )
