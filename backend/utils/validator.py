import pandas as pd
from typing import List, Dict, Any, Tuple
import io

REQUIRED_COLUMNS = [
    "resource_id",
    "resource_name",
    "resource_type",
    "owner",
    "department",
    "environment",
    "project_status",
    "cpu_usage",
    "ram_usage",
    "storage_usage",
    "network_usage",
    "monthly_cost",
    "days_idle",
    "dependency_count",
    "cloud_provider"
]

def validate_csv(csv_content: bytes) -> Tuple[bool, List[str], List[Dict[str, Any]]]:
    """
    Validates the uploaded infrastructure CSV file.
    Returns:
        - bool: True if valid, False otherwise
        - List[str]: List of validation error messages
        - List[Dict[str, Any]]: Parsed records if valid
    """
    errors = []
    records = []
    
    try:
        # Decode CSV content
        decoded_content = csv_content.decode("utf-8")
        df = pd.read_csv(io.StringIO(decoded_content))
    except Exception as e:
        return False, [f"Failed to parse CSV file: {str(e)}"], []

    # 1. Check for missing required columns
    missing_cols = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_cols:
        errors.append(f"Missing required columns: {', '.join(missing_cols)}")
        return False, errors, []

    # 2. Row by row validation
    for index, row in df.iterrows():
        row_num = index + 2  # 1-indexed plus header row
        
        # Check for nulls in required fields
        nulls = row.isnull()
        null_cols = [col for col in REQUIRED_COLUMNS if nulls[col]]
        if null_cols:
            errors.append(f"Row {row_num}: Missing values in columns: {', '.join(null_cols)}")
            continue
            
        # Parse and validate numeric fields
        try:
            cpu = float(row['cpu_usage'])
            ram = float(row['ram_usage'])
            storage = float(row['storage_usage'])
            network = float(row['network_usage'])
            cost = float(row['monthly_cost'])
            days_idle = int(row['days_idle'])
            dependencies = int(row['dependency_count'])
        except ValueError as e:
            errors.append(f"Row {row_num}: Invalid numeric format. Details: {str(e)}")
            continue

        # Range checks
        if not (0 <= cpu <= 100):
            errors.append(f"Row {row_num}: cpu_usage must be between 0 and 100. Got: {cpu}%")
        if not (0 <= ram <= 100):
            errors.append(f"Row {row_num}: ram_usage must be between 0 and 100. Got: {ram}%")
        if not (0 <= storage <= 100):
            errors.append(f"Row {row_num}: storage_usage must be between 0 and 100. Got: {storage}%")
        if network < 0:
            errors.append(f"Row {row_num}: network_usage cannot be negative. Got: {network}")
        if cost < 0:
            errors.append(f"Row {row_num}: monthly_cost cannot be negative. Got: {cost}")
        if days_idle < 0:
            errors.append(f"Row {row_num}: days_idle cannot be negative. Got: {days_idle}")
        if dependencies < 0:
            errors.append(f"Row {row_num}: dependency_count cannot be negative. Got: {dependencies}")

        # Assemble clean record
        records.append({
            "resource_id": str(row["resource_id"]).strip(),
            "resource_name": str(row["resource_name"]).strip(),
            "resource_type": str(row["resource_type"]).strip(),
            "owner": str(row["owner"]).strip(),
            "department": str(row["department"]).strip(),
            "environment": str(row["environment"]).strip(),
            "project_status": str(row["project_status"]).strip(),
            "cpu_usage": cpu,
            "ram_usage": ram,
            "storage_usage": storage,
            "network_usage": network,
            "monthly_cost": cost,
            "days_idle": days_idle,
            "dependency_count": dependencies,
            "cloud_provider": str(row["cloud_provider"]).strip()
        })

    if errors:
        return False, errors[:15], []  # Return first 15 errors to avoid flooding response

    return True, [], records
