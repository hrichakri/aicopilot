import requests
import json

BASE_URL = "http://localhost:8000"

def test_predict_rejection():
    """Test AI rejection prediction endpoint"""
    
    print("\n" + "=" * 60)
    print("Testing AI Rejection Prediction")
    print("=" * 60)
    
    # Test Case 1: High Risk Application
    print("\n1. High Risk Application (Age 55, Pension, Missing Docs)")
    print("-" * 60)
    
    data = {
        "name": "Test User",
        "age": 55,
        "aadhaar": "12345",
        "phone": "98765",
        "address": "Delhi",
        "service_type": "pension",
        "documents": []
    }
    
    response = requests.post(f"{BASE_URL}/api/predict-rejection", json=data)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Rejection Probability: {result['rejection_probability']:.0%}")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Prediction: {result['prediction']}")
    print(f"Reason: {result['reason']}")
    print(f"Confidence: {result['confidence']:.0%}")
    
    # Test Case 2: Low Risk Application
    print("\n2. Low Risk Application (Valid Data)")
    print("-" * 60)
    
    data = {
        "name": "Rajesh Kumar",
        "age": 65,
        "aadhaar": "123456789012",
        "phone": "9876543210",
        "address": "123 Main Street, Delhi, 110001",
        "service_type": "pension",
        "documents": ["age_proof", "bank_passbook", "address_proof", "income_certificate"]
    }
    
    response = requests.post(f"{BASE_URL}/api/predict-rejection", json=data)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Rejection Probability: {result['rejection_probability']:.0%}")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Prediction: {result['prediction']}")
    print(f"Reason: {result['reason']}")
    print(f"Confidence: {result['confidence']:.0%}")
    
    # Test Case 3: Medium Risk Application
    print("\n3. Medium Risk Application (Some Issues)")
    print("-" * 60)
    
    data = {
        "name": "Priya Sharma",
        "age": 28,
        "aadhaar": "987654321098",
        "phone": "9123456789",
        "address": "456 Park Avenue, Mumbai, 400001",
        "service_type": "ration_card",
        "documents": ["address_proof"]
    }
    
    response = requests.post(f"{BASE_URL}/api/predict-rejection", json=data)
    print(f"Status: {response.status_code}")
    result = response.json()
    print(f"Rejection Probability: {result['rejection_probability']:.0%}")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Prediction: {result['prediction']}")
    print(f"Reason: {result['reason']}")
    print(f"Confidence: {result['confidence']:.0%}")
    
    # Test Case 4: Combined Validation and Prediction
    print("\n4. Combined Validation + Prediction")
    print("-" * 60)
    
    data = {
        "name": "Amit Patel",
        "age": 45,
        "aadhaar": "456789012345",
        "phone": "9988776655",
        "address": "789 Lake Road, Bangalore, 560001",
        "service_type": "driving_license",
        "documents": ["age_proof", "address_proof", "photo"]
    }
    
    # Validation
    val_response = requests.post(f"{BASE_URL}/api/validate-application", json=data)
    val_result = val_response.json()
    
    # Prediction
    pred_response = requests.post(f"{BASE_URL}/api/predict-rejection", json=data)
    pred_result = pred_response.json()
    
    print("Validation Results:")
    print(f"  Errors: {len(val_result['errors'])}")
    print(f"  Risk Score: {val_result['risk_score']}%")
    print(f"  Status: {val_result['validation_status']}")
    
    print("\nPrediction Results:")
    print(f"  Rejection Probability: {pred_result['rejection_probability']:.0%}")
    print(f"  Risk Level: {pred_result['risk_level']}")
    print(f"  Prediction: {pred_result['prediction']}")
    
    print("\n" + "=" * 60)
    print("✓ All prediction tests completed!")
    print("=" * 60)

if __name__ == "__main__":
    try:
        test_predict_rejection()
    except requests.exceptions.ConnectionError:
        print("\n❌ Error: Could not connect to backend server")
        print("Make sure the server is running on http://localhost:8000")
        print("Run: python main.py")
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
