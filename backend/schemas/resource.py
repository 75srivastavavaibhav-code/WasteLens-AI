from pydantic import BaseModel, Field
from typing import List, Optional

class ResourceInput(BaseModel):
    resource_id: str = Field(..., description="Unique identifier of the resource")
    resource_name: str = Field(..., description="Human readable name of the resource")
    resource_type: str = Field(..., description="Type of resource: VM, Database, Storage, Software License")
    owner: str = Field(..., description="Email or ID of the resource owner")
    department: str = Field(..., description="Organization department using the resource")
    environment: str = Field(..., description="Deployment environment: Production, Staging, Development")
    project_status: str = Field(..., description="Status of the associated project: Active, Completed, Abandoned")
    cpu_usage: float = Field(..., ge=0, le=100, description="Average CPU utilization percentage")
    ram_usage: float = Field(..., ge=0, le=100, description="Average RAM utilization percentage")
    storage_usage: float = Field(..., ge=0, le=100, description="Average storage utilization percentage")
    network_usage: float = Field(..., ge=0, description="Average network throughput usage in MB/s")
    monthly_cost: float = Field(..., ge=0, description="Monthly cost of the resource in USD")
    days_idle: int = Field(..., ge=0, description="Number of consecutive days the resource has been idle")
    dependency_count: int = Field(..., ge=0, description="Number of other resources depending on this resource")
    cloud_provider: str = Field(..., description="Cloud provider: AWS, GCP, Azure, SaaS")

class ResourceAnalysis(ResourceInput):
    waste_score: float = Field(..., description="Calculated waste score between 0 and 100")
    priority: str = Field(..., description="Priority tier: Critical, High, Medium, Low, None")
    confidence: float = Field(..., description="Analysis confidence rating (0-100%)")
    recommendation: str = Field(..., description="Tailored enterprise-level recommendation explaining why it was flagged")
    estimated_savings: float = Field(..., description="Estimated monthly savings in USD")
    estimated_annual_savings: float = Field(..., description="Estimated annual savings in USD")
    why_flagged: List[str] = Field(..., description="Explainability reasons why this resource was flagged")

class ExecutiveSummary(BaseModel):
    total_resources: int
    waste_candidates: int
    potential_monthly_savings: float
    potential_annual_savings: float
    highest_priority_resource: Optional[str]
    highest_priority_cost: float
    highest_cost_resource: Optional[str]
    highest_waste_category: str
    highest_risk_resource: Optional[str]
    average_waste_score: float
    average_confidence: float
    short_summary: str
    key_findings: List[str]

class AnalysisResponse(BaseModel):
    resources: List[ResourceAnalysis]
    summary: ExecutiveSummary
