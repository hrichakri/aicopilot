import numpy as np
from typing import Dict
from utils.validation import validate_application

def calculate_risk_factors(form_data: Dict) -> Dict[str, float]:
    factors = {}
    
    validation = validate_application(form_data)
    
    factors["validation_errors"] = len(validation["errors"]) * 0.15
    factors["missing_warnings"] = len(validation["warnings"]) * 0.08
    
    age = form_data.get("age", 0)
    service_type = form_data.get("service_type", "")
    
    if service_type == "pension":
        if age < 60:
            factors["age_mismatch"] = 0.30
        elif age >= 60 and age < 65:
            factors["age_mismatch"] = 0.05
        else:
            factors["age_mismatch"] = 0.0
    
    documents = form_data.get("documents", [])
    if len(documents) < 2:
        factors["insufficient_documents"] = 0.25
    elif len(documents) < 3:
        factors["insufficient_documents"] = 0.10
    else:
        factors["insufficient_documents"] = 0.0
    
    if not form_data.get("address") or len(form_data.get("address", "")) < 20:
        factors["incomplete_address"] = 0.12
    else:
        factors["incomplete_address"] = 0.0
    
    aadhaar = form_data.get("aadhaar", "")
    if len(aadhaar) != 12:
        factors["invalid_aadhaar"] = 0.20
    else:
        factors["invalid_aadhaar"] = 0.0
    
    return factors

def predict_rejection_risk(form_data: Dict) -> Dict:
    risk_factors = calculate_risk_factors(form_data)
    
    base_risk = 0.10
    total_risk = base_risk + sum(risk_factors.values())
    
    risk_score = min(total_risk, 0.95)
    
    if risk_score < 0.30:
        risk_level = "LOW"
        color = "green"
        message = "Application looks good. Low chance of rejection."
    elif risk_score < 0.60:
        risk_level = "MEDIUM"
        color = "yellow"
        message = "Some issues detected. Please review suggestions."
    else:
        risk_level = "HIGH"
        color = "red"
        message = "High chance of rejection. Please fix errors before submission."
    
    validation = validate_application(form_data)
    top_issues = validation["errors"][:3] if validation["errors"] else validation["warnings"][:2]
    
    return {
        "risk_score": round(risk_score, 2),
        "risk_level": risk_level,
        "color": color,
        "message": message,
        "risk_factors": risk_factors,
        "top_issues": top_issues,
        "confidence": 0.87
    }

def get_ai_suggestions(form_data: Dict) -> list:
    suggestions = []
    validation = validate_application(form_data)
    
    suggestions.extend(validation["suggestions"])
    
    risk_prediction = predict_rejection_risk(form_data)
    if risk_prediction["risk_score"] > 0.5:
        suggestions.append("⚠️ High rejection risk detected. Review all fields carefully.")
    
    return suggestions
