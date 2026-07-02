import urllib.request
import urllib.parse
import json
import os
import sys

def run_lifecycle_test():
    print("=== Running Complete End-to-End Lifecycle Test ===")
    
    # 1. Load CSV content
    csv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sample-data", "sample_infrastructure.csv")
    if not os.path.exists(csv_path):
        print("ERROR: Sample CSV not found!")
        return False
        
    with open(csv_path, "r", encoding="utf-8") as f:
        csv_content = f.read()
        
    # 2. Upload and Parse CSV
    print("\n[Step 1] Uploading and validating CSV via /api/upload...")
    boundary = "----WebKitFormBoundaryWasteLens"
    data = []
    data.append(f"--{boundary}")
    data.append('Content-Disposition: form-data; name="file"; filename="sample_infrastructure.csv"')
    data.append('Content-Type: text/csv')
    data.append('')
    data.append(csv_content)
    data.append(f"--{boundary}--")
    data.append('')
    body = "\r\n".join(data).encode("utf-8")
    
    upload_url = "http://127.0.0.1:3000/api/upload"
    req = urllib.request.Request(upload_url, data=body)
    req.add_header('Content-Type', f'multipart/form-data; boundary={boundary}')
    
    try:
        with urllib.request.urlopen(req) as res:
            res_data = json.loads(res.read().decode("utf-8"))
            if not res_data.get("success"):
                print(f"FAILED: CSV upload rejected. Errors: {res_data.get('errors')}")
                return False
            parsed_records = res_data.get("data", [])
            print(f"SUCCESS: Uploaded successfully. Parsed {len(parsed_records)} records.")
    except Exception as e:
        print(f"FAILED: /api/upload request error: {str(e)}")
        return False
        
    # 3. Perform Analysis via /api/analyze
    print("\n[Step 2] Performing multi-factor analysis via /api/analyze...")
    analyze_url = "http://127.0.0.1:3000/api/analyze"
    analyze_body = json.dumps(parsed_records).encode("utf-8")
    req = urllib.request.Request(analyze_url, data=analyze_body)
    req.add_header('Content-Type', 'application/json')
    
    try:
        with urllib.request.urlopen(req) as res:
            analysis_output = json.loads(res.read().decode("utf-8"))
            resources = analysis_output.get("resources", [])
            summary = analysis_output.get("summary", {})
            
            # Check for new WDE fields
            print("Verifying response schema updates...")
            first_res = resources[0]
            print(f"  Resource fields: estimated_savings={first_res.get('estimated_savings')}, estimated_annual_savings={first_res.get('estimated_annual_savings')}, why_flagged={first_res.get('why_flagged')}")
            print(f"  Summary fields: highest_cost_resource={summary.get('highest_cost_resource')}, average_confidence={summary.get('average_confidence')}%")
            print(f"  Annual savings: {summary.get('potential_annual_savings')}")
            print(f"  Highest Waste Category: {summary.get('highest_waste_category')}")
            print(f"  Highest Risk Resource: {summary.get('highest_risk_resource')}")
            print(f"  Short Summary: {summary.get('short_summary')}")
            
            if "estimated_savings" not in first_res or "estimated_annual_savings" not in first_res or "why_flagged" not in first_res:
                print("FAILED: Missing new resource schema fields.")
                return False
            if "highest_cost_resource" not in summary or "average_confidence" not in summary or "short_summary" not in summary:
                print("FAILED: Missing new summary schema fields.")
                return False
            if "potential_annual_savings" not in summary or "highest_waste_category" not in summary or "highest_risk_resource" not in summary:
                print("FAILED: Missing refined summary schema fields.")
                return False
                
            print("SUCCESS: Response verified successfully with updated WDE schemas.")
    except Exception as e:
        print(f"FAILED: /api/analyze request error: {str(e)}")
        return False

    # 4. Generate PDF Report via /api/report
    print("\n[Step 3] Generating PDF Report via /api/report...")
    report_url = "http://127.0.0.1:3000/api/report"
    report_body = json.dumps(analysis_output).encode("utf-8")
    req = urllib.request.Request(report_url, data=report_body)
    req.add_header('Content-Type', 'application/json')
    
    try:
        with urllib.request.urlopen(req) as res:
            pdf_data = res.read()
            is_pdf = pdf_data.startswith(b"%PDF-")
            print(f"SUCCESS: Received file stream of size {len(pdf_data)} bytes. Is valid PDF: {is_pdf}")
            if not is_pdf or len(pdf_data) == 0:
                print("FAILED: Response is not a valid PDF.")
                return False
    except Exception as e:
        print(f"FAILED: /api/report request error: {str(e)}")
        return False

    print("\n=== End-to-End Lifecycle Test Passed Successfully ===")
    return True

if __name__ == "__main__":
    success = run_lifecycle_test()
    sys.exit(0 if success else 1)
