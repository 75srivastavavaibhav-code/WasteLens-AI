import urllib.request
import json
import sys

def verify_endpoints():
    print("=== Checking waste-lens AI local services ===")
    
    endpoints = {
        "Frontend Landing Page": "http://127.0.0.1:3000/",
        "Frontend Upload Route": "http://127.0.0.1:3000/upload",
        "Backend Health check": "http://127.0.0.1:8000/api/health",
        "Backend Demo Dataset": "http://127.0.0.1:8000/api/demo"
    }
    
    all_success = True
    
    for name, url in endpoints.items():
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=10) as response:
                status = response.status
                if status == 200:
                    print(f"[SUCCESS] {name} ({url}) responds with status 200.")
                else:
                    print(f"[WARNING] {name} ({url}) returned status: {status}")
                    all_success = False
        except Exception as e:
            print(f"[ERROR] {name} ({url}) failed to connect. Details: {str(e)}")
            all_success = False
            
    return all_success

if __name__ == "__main__":
    success = verify_endpoints()
    sys.exit(0 if success else 1)
