import sys
import os

# Add parent directory to path so we can import from backend
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.utils.validator import validate_csv
from backend.decision_engine.wde import (
    calculate_waste_score,
    calculate_confidence,
    calculate_priority,
    estimate_savings,
    generate_recommendation,
    generate_reasons
)

def run_verification():
    print("=== WasteLens AI WDE Verification ===")
    
    # Path to sample CSV
    csv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sample-data", "sample_infrastructure.csv")
    print(f"Reading sample CSV from: {csv_path}")
    
    if not os.path.exists(csv_path):
        print("ERROR: Sample CSV not found!")
        return False
        
    with open(csv_path, "rb") as f:
        csv_content = f.read()
        
    print("Validating CSV columns and metrics...")
    is_valid, errors, records = validate_csv(csv_content)
    
    if not is_valid:
        print(f"ERROR: CSV validation failed with errors: {errors}")
        return False
        
    print(f"SUCCESS: Parsed {len(records)} records with zero validation errors.")
    
    print("\nRunning modular WDE analysis check on first 3 resources...")
    for idx, r in enumerate(records[:3]):
        score = calculate_waste_score(r)
        conf = calculate_confidence(r, score)
        m_savings, a_savings = estimate_savings(r, score)
        prio = calculate_priority(r, score, conf, m_savings)
        rec = generate_recommendation(r, score)
        why = generate_reasons(r, score)
        
        print(f"\nResource {idx+1}: {r['resource_name']} ({r['resource_id']})")
        print(f"  Type: {r['resource_type']} | Cost: ${r['monthly_cost']:.2f}/mo | Est. Savings: ${m_savings:.2f}/mo")
        print(f"  Waste Score: {score}% | Confidence: {conf}% | Priority: {prio}")
        print("  Explainability Factors:")
        for reason in why:
            print(f"    - {reason}")
        print(f"  Recommendation: {rec}")
        
    print("\n=== Verification Completed Successfully ===")
    return True

if __name__ == "__main__":
    success = run_verification()
    sys.exit(0 if success else 1)
