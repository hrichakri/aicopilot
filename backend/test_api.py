"""
API Testing Script
Test all backend endpoints
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_login():
    """Test login endpoint"""
    print("\n" + "="*50)
    print("Testing Login API")
    print("="*50)
    
    response = requests.post(f"{BASE_URL}/api/login", json={
        "username": "operator",
        "password": "demo123"
    })
    
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    return response.json().get('success', False)

def test_validate_form():
    """Test form validation endpoint"""
    print("\n" + "="*50)
    print("Testing Form Validation API")
    print("="*50)
    
    # Test case 1: Invalid form
    invalid_form = {
        "name": "Jo",
        "age": 17,
        "aadhaar": "123",
        "phone": "999",
        "email": "invalid-email",
        "address": "Short",
        "service_type": "pension",
        "income": 50000,
        "documents": []
    }
    
    response = requests.post(f"{BASE_URL}/api/validate-form", json=invalid_form)
    print("\nTest Case 1: Invalid Form")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    # Test case 2: Valid form
    valid_form = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "rajesh@example.com",
        "address": "123 Main Street, Delhi, India - 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card", "age_proof", "bank_passbook"]
    }
    
    response = requests.post(f"{BASE_URL}/api/validate-form", json=valid_form)
    print("\nTest Case 2: Valid Form")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_predict_rejection():
    """Test rejection prediction endpoint"""
    print("\n" + "="*50)
    print("Testing Rejection Prediction API")
    print("="*50)
    
    # High risk application
    high_risk_form = {
        "name": "Test User",
        "age": 55,
        "aadhaar": "123",
        "phone": "999",
        "email": "",
        "address": "Short",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card"]
    }
    
    response = requests.post(f"{BASE_URL}/api/predict-rejection", json=high_risk_form)
    print("\nTest Case: High Risk Application")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    # Low risk application
    low_risk_form = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "rajesh@example.com",
        "address": "123 Main Street, Delhi, India - 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card", "age_proof", "bank_passbook"]
    }
    
    response = requests.post(f"{BASE_URL}/api/predict-rejection", json=low_risk_form)
    print("\nTest Case: Low Risk Application")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_service_rules():
    """Test service rules endpoint"""
    print("\n" + "="*50)
    print("Testing Service Rules API")
    print("="*50)
    
    services = ["pension", "ration_card", "driving_license"]
    
    for service in services:
        response = requests.get(f"{BASE_URL}/api/service-rules?service_type={service}")
        print(f"\nService: {service}")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_submit_application():
    """Test application submission endpoint"""
    print("\n" + "="*50)
    print("Testing Application Submission API")
    print("="*50)
    
    valid_form = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "rajesh@example.com",
        "address": "123 Main Street, Delhi, India - 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card", "age_proof", "bank_passbook"]
    }
    
    response = requests.post(f"{BASE_URL}/api/submit-application", json=valid_form)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def test_check_eligibility():
    """Test eligibility check endpoint"""
    print("\n" + "="*50)
    print("Testing Eligibility Check API")
    print("="*50)
    
    # Eligible application
    eligible_form = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "rajesh@example.com",
        "address": "123 Main Street, Delhi, India - 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card", "age_proof", "bank_passbook"]
    }
    
    response = requests.post(f"{BASE_URL}/api/check-eligibility", json=eligible_form)
    print("\nTest Case: Eligible Application")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    # Ineligible application
    ineligible_form = {
        "name": "Young User",
        "age": 55,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "email": "young@example.com",
        "address": "123 Main Street, Delhi, India - 110001",
        "service_type": "pension",
        "income": 50000,
        "documents": ["aadhaar_card"]
    }
    
    response = requests.post(f"{BASE_URL}/api/check-eligibility", json=ineligible_form)
    print("\nTest Case: Ineligible Application")
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")

def run_all_tests():
    """Run all API tests"""
    print("\n" + "="*60)
    print("🚀 Starting API Tests for AI Co-Pilot Backend")
    print("="*60)
    
    try:
        # Test root endpoint
        response = requests.get(BASE_URL)
        print(f"\n✅ Backend is running at {BASE_URL}")
        print(f"Response: {response.json()}")
        
        # Run all tests
        test_login()
        test_validate_form()
        test_predict_rejection()
        test_service_rules()
        test_check_eligibility()
        test_submit_application()
        
        print("\n" + "="*60)
        print("✅ All API tests completed successfully!")
        print("="*60)
        
    except requests.exceptions.ConnectionError:
        print(f"\n❌ Error: Cannot connect to backend at {BASE_URL}")
        print("Please make sure the backend server is running:")
        print("  cd backend")
        print("  python main.py")
    except Exception as e:
        print(f"\n❌ Error during testing: {str(e)}")

if __name__ == "__main__":
    run_all_tests()
