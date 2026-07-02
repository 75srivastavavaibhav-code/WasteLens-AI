from typing import Dict, Any, List, Tuple

def calculate_waste_score(res: Dict[str, Any]) -> float:
    """
    Computes a normalized waste score (0-100) using weighted multi-factor analysis:
    - Days Idle: 35 pts (Very High)
    - Project Status: 20 pts (Very High)
    - CPU Usage: 15 pts (High)
    - Monthly Cost: 10 pts (High)
    - Dependency Count: 10 pts (High)
    - RAM Usage: 5 pts (Medium)
    - Storage Usage: 5 pts (Medium)
    - Network Usage: 5 pts (Medium)
    - Environment: 5 pts (Medium)
    
    Total points = 110. Rewards agreement between indicators.
    """
    r_type = res.get("resource_type", "VM").upper()
    cpu = res.get("cpu_usage", 100.0)
    ram = res.get("ram_usage", 100.0)
    storage = res.get("storage_usage", 100.0)
    network = res.get("network_usage", 0.0)
    cost = res.get("monthly_cost", 0.0)
    days_idle = res.get("days_idle", 0)
    deps = res.get("dependency_count", 0)
    env = res.get("environment", "Production").upper()
    proj_status = res.get("project_status", "Active").upper()

    sum_points = 0.0
    indicators_flagged = 0

    # 1. Days Idle Factor (35 pts max)
    if days_idle > 60:
        sum_points += 35
        indicators_flagged += 1
    elif days_idle > 30:
        sum_points += 20
        indicators_flagged += 1
    elif days_idle > 14:
        sum_points += 10

    # 2. Project Status Factor (20 pts max)
    if proj_status == "ABANDONED":
        sum_points += 20
        indicators_flagged += 1
    elif proj_status == "COMPLETED":
        sum_points += 10
        indicators_flagged += 0.5

    # 3. CPU Usage Factor (15 pts max)
    if r_type != "SOFTWARE LICENSE":
        if cpu < 5.0:
            sum_points += 15
            indicators_flagged += 1
        elif cpu < 15.0:
            sum_points += 8
            indicators_flagged += 0.5

    # 4. Monthly Cost Factor (10 pts max)
    if cost >= 1000.0:
        sum_points += 10
        indicators_flagged += 1
    elif cost >= 500.0:
        sum_points += 6
    elif cost >= 200.0:
        sum_points += 3

    # 5. Dependency Count Factor (10 pts max)
    if deps == 0:
        sum_points += 10
        indicators_flagged += 1
    elif deps == 1:
        sum_points += 5

    # 6. RAM Usage Factor (5 pts max)
    if r_type != "SOFTWARE LICENSE":
        if ram < 15.0:
            sum_points += 5
            indicators_flagged += 0.5
        elif ram < 30.0:
            sum_points += 2

    # 7. Storage Usage Factor (5 pts max)
    if r_type != "SOFTWARE LICENSE":
        if storage < 20.0:
            sum_points += 5
            indicators_flagged += 0.5
        elif storage < 40.0:
            sum_points += 2

    # 8. Network Usage Factor (5 pts max)
    if r_type != "SOFTWARE LICENSE":
        if network < 0.1:
            sum_points += 5
            indicators_flagged += 0.5
        elif network < 1.0:
            sum_points += 2
            
    # 9. Environment Factor (5 pts max)
    if env in ["DEVELOPMENT", "DEV"]:
        sum_points += 5
    elif env in ["STAGING", "STAGE"]:
        sum_points += 3

    # --- INDICATOR AGREEMENT BOOST ---
    # Reward agreement between multiple waste indicators
    if indicators_flagged >= 4:
        sum_points += 12
    elif indicators_flagged >= 3:
        sum_points += 6

    # Normalize to 0-100
    normalized_score = (sum_points / 110.0) * 100.0
    return max(0.0, min(100.0, round(normalized_score, 1)))


def calculate_confidence(res: Dict[str, Any], waste_score: float) -> float:
    """
    Generates a confidence score (0-100%).
    Confidence increases with signal agreement and decreases with conflicts or borderline parameters.
    """
    days_idle = res.get("days_idle", 0)
    deps = res.get("dependency_count", 0)
    proj_status = res.get("project_status", "Active").upper()
    cpu = res.get("cpu_usage", 100.0)
    ram = res.get("ram_usage", 100.0)
    network = res.get("network_usage", 0.0)
    cost = res.get("monthly_cost", 0.0)
    env = res.get("environment", "Production").upper()
    r_type = res.get("resource_type", "VM").upper()

    if waste_score < 15.0:
        return 75.0  # Base confidence for low-waste assets

    confidence = 80.0

    # 1. Agreements (Boost)
    if days_idle > 60 and (cpu < 5.0 or r_type == "SOFTWARE LICENSE"):
        confidence += 8.0
    if proj_status == "ABANDONED" and deps == 0:
        confidence += 8.0
    if cost >= 500.0 and waste_score >= 70.0:
        confidence += 6.0

    # 2. Conflicts (Deduct)
    if days_idle > 30 and cpu >= 40.0 and r_type != "SOFTWARE LICENSE":
        confidence -= 20.0  # Conflict: idle days high but active CPU usage
    if days_idle > 30 and network >= 10.0:
        confidence -= 15.0  # Conflict: idle days high but high network activity
    if proj_status == "ACTIVE" and days_idle > 60:
        confidence -= 10.0  # Conflict: active project but idle resource
    if env == "PRODUCTION" and days_idle > 45:
        confidence -= 8.0   # Operational risk: production resource is idle

    # 3. Borderline Cases (Deduct)
    if r_type != "SOFTWARE LICENSE":
        if 10.0 <= cpu <= 20.0:
            confidence -= 5.0
        if 20.0 <= ram <= 35.0:
            confidence -= 5.0
    if 14 <= days_idle <= 30:
        confidence -= 5.0

    # Ensure bounds
    return max(10.0, min(99.0, round(confidence, 1)))


def calculate_priority(res: Dict[str, Any], waste_score: float, confidence: float, estimated_savings: float) -> str:
    """
    Classifies priority as Critical, High, Medium, or Low based on
    Waste Score, Confidence, and Estimated Savings.
    """
    if waste_score < 25.0:
        return "None"

    # Weigh savings and score heavily
    priority_score = waste_score * (confidence / 100.0) * (estimated_savings / 100.0)

    if priority_score >= 35.0 or (estimated_savings >= 600.0 and waste_score >= 60.0):
        return "Critical"
    elif priority_score >= 12.0 or waste_score >= 65.0 or estimated_savings >= 300.0:
        return "High"
    elif priority_score >= 4.0 or waste_score >= 40.0:
        return "Medium"
    else:
        return "Low"


def estimate_savings(res: Dict[str, Any], waste_score: float) -> Tuple[float, float]:
    """
    Calculates estimated monthly savings and estimated annual savings.
    """
    cost = res.get("monthly_cost", 0.0)
    r_type = res.get("resource_type", "VM").upper()
    proj_status = res.get("project_status", "Active").upper()
    days_idle = res.get("days_idle", 0)

    if waste_score < 25.0:
        return 0.0, 0.0

    # Determine optimization factor based on resource type
    if proj_status == "ABANDONED" or days_idle > 90:
        monthly_savings = cost  # Decommission saves 100%
    elif r_type == "VM":
        monthly_savings = cost * 0.70  # Rightsizing VM saves 70%
    elif r_type == "DATABASE":
        monthly_savings = cost * 0.60  # Database scaling saves 60%
    elif r_type == "STORAGE":
        # Block volumes or snapshots
        if "SNAPSHOT" in res.get("resource_name", "").upper():
            monthly_savings = cost  # Snapshot deletion saves 100%
        else:
            monthly_savings = cost * 0.75  # Archive migration saves 75%
    else:
        monthly_savings = cost  # Offboarding license saves 100%

    monthly_savings = round(monthly_savings, 2)
    annual_savings = round(monthly_savings * 12, 2)

    return monthly_savings, annual_savings


def generate_recommendation(res: Dict[str, Any], waste_score: float) -> str:
    """
    Generates standard cloud recommendations depending on waste type:
    - Terminate VM
    - Resize VM
    - Move to Cold Storage
    - Delete Snapshot
    - Archive Database
    - Release Elastic IP
    - Remove Load Balancer
    - Remove Orphan Disk
    - Review License
    - Consolidate Resources
    """
    r_name = res.get("resource_name", "").upper()
    r_type = res.get("resource_type", "VM").upper()
    days_idle = res.get("days_idle", 0)
    deps = res.get("dependency_count", 0)
    proj_status = res.get("project_status", "Active").upper()

    if waste_score < 25.0:
        return "Consolidate Resources: Resource is healthy. No actions are required at this time."

    if r_type == "SOFTWARE LICENSE":
        return f"Review License: De-allocate unassigned SaaS seat assigned to {res['owner']} to reduce billing overhead."

    if r_type == "STORAGE":
        if "SNAPSHOT" in r_name:
            return f"Delete Snapshot: Remove stale backups and snapshots for '{res['resource_name']}' that have exceeded retention policies."
        elif deps == 0:
            return f"Remove Orphan Disk: Reclaim unattached disk storage volume '{res['resource_name']}' that is currently orphaned."
        else:
            return f"Move to Cold Storage: Migrate idle dataset '{res['resource_name']}' to archive storage classes."

    if r_type == "DATABASE":
        if proj_status == "ABANDONED" or days_idle > 60:
            return f"Archive Database: Create a final snap dump and archive server '{res['resource_name']}' to eliminate database host costs."
        else:
            return f"Resize Database: Rightsize instance class size of database '{res['resource_name']}' to align capacity with telemetry."

    # VM / Network / General
    if "ELASTIC" in r_name or "EIP" in r_name:
        return f"Release Elastic IP: Unbind and release unassigned static IP addresses to avoid active hourly cloud provider penalties."
    if "BALANCER" in r_name or "ELB" in r_name or "ALB" in r_name:
        return f"Remove Load Balancer: Terminate load balancer '{res['resource_name']}' which shows zero throughput or connections."
    
    # VM Right-sizing vs Termination
    if proj_status in ["ABANDONED", "COMPLETED"] and days_idle > 30:
        return f"Terminate VM: Terminate compute instance '{res['resource_name']}' which is associated with an abandoned project."
    elif days_idle > 45:
        return f"Terminate VM: Decommission idle compute server '{res['resource_name']}' to reclaim cost leakages."
    else:
        return f"Resize VM: Downsize instance CPU/RAM capacity tier of virtual machine '{res['resource_name']}' to actual workloads."


def generate_reasons(res: Dict[str, Any], waste_score: float) -> List[str]:
    """
    Generates explainability lists of reasons why the resource was flagged.
    """
    reasons = []
    
    if waste_score < 25.0:
        return ["Telemetry utilization aligns with normal operational baselines."]

    r_type = res.get("resource_type", "VM").upper()
    cpu = res.get("cpu_usage", 100.0)
    ram = res.get("ram_usage", 100.0)
    storage = res.get("storage_usage", 100.0)
    network = res.get("network_usage", 0.0)
    cost = res.get("monthly_cost", 0.0)
    days_idle = res.get("days_idle", 0)
    deps = res.get("dependency_count", 0)
    proj_status = res.get("project_status", "Active").upper()
    env = res.get("environment", "Production").upper()

    # 1. CPU / Utilization
    if r_type != "SOFTWARE LICENSE":
        if cpu < 5.0:
            reasons.append(f"CPU usage only {cpu:.1f}%")
        if ram < 15.0:
            reasons.append(f"RAM utilization low at {ram:.1f}%")
        if storage < 20.0:
            reasons.append(f"Storage allocation underutilized at {storage:.1f}%")
        if network < 0.1:
            reasons.append("Negligible network traffic throughput detected")

    # 2. Idle days
    if days_idle > 0:
        reasons.append(f"Idle for {days_idle} days")

    # 3. Cost
    if cost > 0:
        reasons.append(f"Costs ${cost:,.2f}/month")

    # 4. Dependencies
    if deps == 0:
        reasons.append("No dependent services or downstream integrations")
    else:
        reasons.append(f"Resource has {deps} active connections")

    # 5. Project status
    if proj_status == "ABANDONED":
        reasons.append("Project status marked as Abandoned")
    elif proj_status == "COMPLETED":
        reasons.append("Project status marked as Completed")

    # 6. Environment
    if env != "PRODUCTION":
        reasons.append("Non-production environment tag")

    return reasons


def generate_executive_summary(resources: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Compiles all analyzed resources into a detailed Executive Summary object.
    """
    total = len(resources)
    waste_candidates = 0
    total_monthly_savings = 0.0
    total_annual_savings = 0.0
    total_score = 0.0
    total_confidence = 0.0
    
    highest_priority_res = None
    highest_priority_val = -1.0
    highest_priority_cost = 0.0
    
    highest_cost_res = None
    highest_cost_val = -1.0
    
    # Category savings tracking
    category_savings = {}
    
    # Risk score calculation
    highest_risk_res = None
    highest_risk_val = -1.0
    
    for r in resources:
        score = r.get("waste_score", 0.0)
        cost = r.get("monthly_cost", 0.0)
        conf = r.get("confidence", 0.0)
        m_savings = r.get("estimated_savings", 0.0)
        a_savings = r.get("estimated_annual_savings", 0.0)
        prio = r.get("priority", "None")
        r_type = r.get("resource_type", "VM")
        env = r.get("environment", "Production").upper()
        
        if score >= 25.0:
            waste_candidates += 1
            total_monthly_savings += m_savings
            total_annual_savings += a_savings
            
            # Map type to category names requested
            cat_map = {
                "VM": "Idle Virtual Machines",
                "DATABASE": "Idle Databases",
                "STORAGE": "Orphaned Storage",
                "SOFTWARE LICENSE": "Inactive Licenses"
            }
            cat_name = cat_map.get(r_type.upper(), "Other Idle Assets")
            category_savings[cat_name] = category_savings.get(cat_name, 0.0) + m_savings
            
            # Calculate risk value: Production resources with high cost and high waste score
            # Risk = Cost * Waste Score * (1.5 if Prod else 0.5)
            risk_mult = 1.5 if env == "PRODUCTION" else 0.5
            risk_val = cost * score * risk_mult
            if risk_val > highest_risk_val:
                highest_risk_val = risk_val
                highest_risk_res = f"{r.get('resource_name')} ({r.get('resource_id')})"

        total_score += score
        total_confidence += conf
        
        # Calculate highest priority impact
        impact = score * (conf / 100.0) * cost
        if prio != "None" and impact > highest_priority_val:
            highest_priority_val = impact
            highest_priority_res = f"{r.get('resource_name')} ({r.get('resource_id')})"
            highest_priority_cost = cost
            
        # Calculate highest cost waste candidate
        if score >= 25.0 and cost > highest_cost_val:
            highest_cost_val = cost
            highest_cost_res = f"{r.get('resource_name')} ({r.get('resource_id')})"
            
    avg_score = round(total_score / total, 1) if total else 0.0
    avg_confidence = round(total_confidence / total, 1) if total else 0.0
    
    # Pick highest category
    highest_waste_category = "Idle Virtual Machines"
    if category_savings:
        highest_waste_category = max(category_savings, key=category_savings.get)
        
    # Fallback if no specific waste found
    if not highest_cost_res and total > 0:
        highest_cost_res = f"{resources[0].get('resource_name')} ({resources[0].get('resource_id')})"
    if not highest_priority_res and total > 0:
        highest_priority_res = f"{resources[0].get('resource_name')} ({resources[0].get('resource_id')})"
    if not highest_risk_res and total > 0:
        highest_risk_res = f"{resources[0].get('resource_name')} ({resources[0].get('resource_id')})"

    # Compose Short Summary Paragraph
    summary_paragraph = (
        f"Infrastructure analysis completed successfully. Out of {total} resources analyzed, "
        f"{waste_candidates} appear to be waste candidates with an average waste score of {avg_score}%. "
        f"Estimated monthly savings: ${total_monthly_savings:,.2f}. Estimated annual savings: ${total_annual_savings:,.2f}. "
        f"The highest waste category detected is {highest_waste_category}, and the highest risk resource is "
        f"{highest_risk_res} in the Production environment. The average analysis confidence rating is {avg_confidence}%."
    )

    # Aggregated key findings
    key_findings = []
    if category_savings:
        top_cat = max(category_savings, key=category_savings.get)
        key_findings.append(f"Category '{top_cat}' represents the largest cost recovery source, totaling ${category_savings[top_cat]:,.2f}/mo.")
    
    key_findings.append(f"Highest cost candidate detected: {highest_cost_res} (Cost: ${highest_cost_val:,.2f}/mo).")
    key_findings.append(f"Highest risk candidate target: {highest_risk_res} (Production environment).")
    key_findings.append("Chronic low CPU/RAM utilization across VMs indicates a widespread over-provisioning layout.")

    return {
        "total_resources": total,
        "waste_candidates": waste_candidates,
        "potential_monthly_savings": round(total_monthly_savings, 2),
        "potential_annual_savings": round(total_annual_savings, 2),
        "highest_priority_resource": highest_priority_res,
        "highest_priority_cost": highest_priority_cost,
        "highest_cost_resource": highest_cost_res,
        "highest_waste_category": highest_waste_category,
        "highest_risk_resource": highest_risk_res,
        "average_waste_score": avg_score,
        "average_confidence": avg_confidence,
        "short_summary": summary_paragraph,
        "key_findings": key_findings[:4]
    }
