import requests
import json

BASE_URL = "http://localhost:8000"

def test_root():
    """Test root endpoint"""
    print("\n=== Testing Root Endpoint ===")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_validate_valid_application():
    """Test validation with valid data"""
    print("\n=== Testing Valid Application ===")
    
    data = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "rajesh@example.com",
        "address": "123 Main Street, Delhi, 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["age_proof", "bank_passbook", "address_proof", "income_certificate"]
    }
    
    response = requests.post(f"{BASE_URL}/api/validate-application", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_validate_invalid_application():
    """Test validation with invalid data"""
    print("\n=== Testing Invalid Application ===")
    
    data = {
        "name": "R",
        "age": 55,
        "aadhaar": "12345",
        "phone": "98765",
        "address": "Delhi",
        "service_type": "pension",
        "documents": []
    }
    
    response = requests.post(f"{BASE_URL}/api/validate-application", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_submit_application():
    """Test application submission"""
    print("\n=== Testing Application Submission ===")
    
    data = {
        "name": "Priya Sharma",
        "age": 28,
        "aadhaar": "987654321098",
        "phone": "9123456789",
        "address": "456 Park Avenue, Mumbai, 400001",
        "service_type": "ration_card",
        "documents": ["address_proof", "income_certificate", "photo"]
    }
    
    response = requests.post(f"{BASE_URL}/api/submit-application", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_get_service_rules():
    """Test getting service rules"""
    print("\n=== Testing Service Rules ===")
    
    response = requests.get(f"{BASE_URL}/api/service-rules/pension")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_health_check():
    """Test health check"""
    print("\n=== Testing Health Check ===")
    
    response = requests.get(f"{BASE_URL}/api/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

if __name__ == "__main__":
    print("=" * 60)
    print("CSC AI Co-Pilot Backend API Tests")
    print("=" * 60)
    
    try:
        test_root()
        test_health_check()
        test_validate_valid_application()
        test_validate_invalid_application()
        test_submit_application()
        test_get_service_rules()
        
        print("\n" + "=" * 60)
        print("All tests completed!")
        print("=" * 60)
        
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend server")
        print("Make sure the server is running on http://localhost:8000")
        print("Run: python main.py")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
