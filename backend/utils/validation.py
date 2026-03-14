import re
from typing import Dict, List

def validate_aadhaar(aadhaar: str) -> bool:
    return len(aadhaar) == 12 and aadhaar.isdigit()

def validate_phone(phone: str) -> bool:
    return len(phone) == 10 and phone.isdigit()

def validate_email(email: str) -> bool:
    if not email:
        return True
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))

def validate_application(form_data: Dict) -> Dict:
    errors = []
    warnings = []
    suggestions = []
    
    if not form_data.get("name") or len(form_data["name"]) < 3:
        errors.append("Name must be at least 3 characters")
        suggestions.append("Enter full name as per government ID")
    
    age = form_data.get("age", 0)
    if age < 18:
        errors.append("Applicant must be at least 18 years old")
    
    aadhaar = form_data.get("aadhaar", "")
    if not validate_aadhaar(aadhaar):
        errors.append("Aadhaar number must be exactly 12 digits")
        suggestions.append("Enter Aadhaar without spaces or dashes")
    
    phone = form_data.get("phone", "")
    if not validate_phone(phone):
        errors.append("Phone number must be exactly 10 digits")
    
    email = form_data.get("email")
    if email and not validate_email(email):
        errors.append("Invalid email format")
    
    if not form_data.get("address") or len(form_data["address"]) < 10:
        errors.append("Address must be at least 10 characters")
        suggestions.append("Provide complete address with pin code")
    
    service_type = form_data.get("service_type", "")
    if service_type == "pension" and age < 60:
        errors.append("Age requirement not met for pension scheme (minimum 60 years)")
        suggestions.append("Applicant must be at least 60 years old for pension")
    
    if service_type == "pension" and age >= 55 and age < 60:
        warnings.append("Applicant is close to pension eligibility age")
    
    documents = form_data.get("documents", [])
    required_docs = get_required_documents(service_type)
    
    for doc in required_docs:
        if doc not in documents:
            errors.append(f"Missing required document: {doc}")
            suggestions.append(f"Please upload {doc}")
    
    if service_type in ["ration_card", "income_certificate"] and not form_data.get("income"):
        warnings.append("Income information recommended for this service")
    
    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "suggestions": suggestions,
        "validated_fields": {
            "name": bool(form_data.get("name")),
            "age": age >= 18,
            "aadhaar": validate_aadhaar(aadhaar),
            "phone": validate_phone(phone),
            "address": bool(form_data.get("address")),
            "documents": len(documents) >= len(required_docs)
        }
    }

def get_required_documents(service_type: str) -> List[str]:
    doc_requirements = {
        "pension": ["aadhaar_card", "age_proof", "bank_passbook"],
        "ration_card": ["aadhaar_card", "address_proof", "income_certificate"],
        "driving_license": ["aadhaar_card", "address_proof", "photo", "age_proof"],
        "birth_certificate": ["hospital_certificate", "parent_id", "address_proof"],
        "income_certificate": ["aadhaar_card", "salary_slip", "bank_statement"],
        "caste_certificate": ["aadhaar_card", "address_proof", "caste_proof"],
        "domicile_certificate": ["aadhaar_card", "address_proof", "residence_proof"]
    }
    return doc_requirements.get(service_type, ["aadhaar_card"])
