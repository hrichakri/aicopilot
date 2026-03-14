import joblib
import json
import numpy as np
from typing import Dict, Tuple

class RejectionPredictor:
    """AI model for predicting application rejection probability"""
    
    def __init__(self, model_path: str = "rejection_model.pkl", info_path: str = "model_info.json"):
        """Initialize the predictor with trained model"""
        try:
            self.model = joblib.load(model_path)
            
            with open(info_path, 'r') as f:
                self.model_info = json.load(f)
            
            self.feature_columns = self.model_info['feature_columns']
            print(f"✓ Rejection prediction model loaded (Accuracy: {self.model_info['accuracy']:.2%})")
            
        except FileNotFoundError:
            print("⚠ Model not found. Run: python train_model.py")
            self.model = None
            self.feature_columns = []
    
    def prepare_features(self, application: Dict) -> np.ndarray:
        """Convert application data to model features"""
        
        # Extract data
        age = application.get('age', 0)
        aadhaar = application.get('aadhaar', '')
        phone = application.get('phone', '')
        address = application.get('address', '')
        service_type = application.get('service_type', '')
        documents = application.get('documents', [])
        
        # Calculate missing documents based on service type
        service_rules = {
            'pension': ['age_proof', 'bank_passbook', 'address_proof', 'income_certificate'],
            'ration_card': ['address_proof', 'income_certificate', 'photo'],
            'driving_license': ['age_proof', 'address_proof', 'photo'],
            'birth_certificate': ['hospital_certificate', 'parent_id'],
            'income_certificate': ['address_proof', 'salary_slip'],
            'caste_certificate': ['address_proof', 'caste_proof'],
            'domicile_certificate': ['address_proof', 'residence_proof']
        }
        
        required_docs = service_rules.get(service_type, [])
        missing_docs = len([doc for doc in required_docs if doc not in documents])
        
        # Validate fields
        invalid_aadhaar = 1 if (not aadhaar or len(aadhaar) != 12 or not aadhaar.isdigit()) else 0
        invalid_phone = 1 if (not phone or len(phone) != 10 or not phone.isdigit()) else 0
        incomplete_address = 1 if (not address or len(address.strip()) < 10) else 0
        
        # Service type encoding (one-hot)
        service_type_pension = 1 if service_type == 'pension' else 0
        service_type_ration_card = 1 if service_type == 'ration_card' else 0
        service_type_driving_license = 1 if service_type == 'driving_license' else 0
        
        # Create feature array
        features = np.array([[
            age,
            missing_docs,
            invalid_aadhaar,
            invalid_phone,
            incomplete_address,
            service_type_pension,
            service_type_ration_card,
            service_type_driving_license
        ]])
        
        return features
    
    def predict(self, application: Dict) -> Dict:
        """Predict rejection probability for an application"""
        
        if self.model is None:
            # Fallback to rule-based prediction
            return self._rule_based_prediction(application)
        
        # Prepare features
        features = self.prepare_features(application)
        
        # Make prediction
        prediction = self.model.predict(features)[0]
        probabilities = self.model.predict_proba(features)[0]
        
        rejection_probability = float(probabilities[1])
        
        # Determine risk level
        if rejection_probability < 0.3:
            risk_level = "Low"
        elif rejection_probability < 0.6:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        # Determine main reason
        reason = self._get_rejection_reason(application, features[0])
        
        return {
            "rejection_probability": round(rejection_probability, 2),
            "risk_level": risk_level,
            "prediction": "Likely Rejected" if prediction == 1 else "Likely Approved",
            "reason": reason,
            "confidence": round(max(probabilities), 2)
        }
    
    def _get_rejection_reason(self, application: Dict, features: np.ndarray) -> str:
        """Determine the main reason for potential rejection"""
        
        reasons = []
        
        # Check age eligibility
        age = application.get('age', 0)
        service_type = application.get('service_type', '')
        
        if service_type == 'pension' and age < 60:
            reasons.append(f"Age {age} below minimum requirement (60 years)")
        
        # Check missing documents
        missing_docs = int(features[1])
        if missing_docs > 0:
            reasons.append(f"Missing {missing_docs} required document(s)")
        
        # Check invalid Aadhaar
        if features[2] == 1:
            reasons.append("Invalid Aadhaar number format")
        
        # Check invalid phone
        if features[3] == 1:
            reasons.append("Invalid phone number format")
        
        # Check incomplete address
        if features[4] == 1:
            reasons.append("Incomplete address information")
        
        if reasons:
            return "; ".join(reasons)
        else:
            return "All validations passed"
    
    def _rule_based_prediction(self, application: Dict) -> Dict:
        """Fallback rule-based prediction when model is not available"""
        
        risk_score = 10  # Base risk
        reasons = []
        
        # Age check
        age = application.get('age', 0)
        service_type = application.get('service_type', '')
        
        if service_type == 'pension' and age < 60:
            risk_score += 30
            reasons.append(f"Age {age} below pension requirement (60 years)")
        
        # Aadhaar check
        aadhaar = application.get('aadhaar', '')
        if not aadhaar or len(aadhaar) != 12:
            risk_score += 20
            reasons.append("Invalid Aadhaar format")
        
        # Phone check
        phone = application.get('phone', '')
        if not phone or len(phone) != 10:
            risk_score += 10
            reasons.append("Invalid phone format")
        
        # Documents check
        documents = application.get('documents', [])
        if len(documents) == 0:
            risk_score += 25
            reasons.append("No documents uploaded")
        
        # Address check
        address = application.get('address', '')
        if not address or len(address) < 10:
            risk_score += 12
            reasons.append("Incomplete address")
        
        risk_score = min(risk_score, 100)
        rejection_probability = risk_score / 100
        
        if rejection_probability < 0.3:
            risk_level = "Low"
        elif rejection_probability < 0.6:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        return {
            "rejection_probability": round(rejection_probability, 2),
            "risk_level": risk_level,
            "prediction": "Likely Rejected" if rejection_probability > 0.5 else "Likely Approved",
            "reason": "; ".join(reasons) if reasons else "All validations passed",
            "confidence": 0.85
        }

# Global predictor instance
predictor = None

def get_predictor() -> RejectionPredictor:
    """Get or create predictor instance"""
    global predictor
    if predictor is None:
        predictor = RejectionPredictor()
    return predictor
