from typing import Dict
import json

SERVICE_RULES = {
    "pension": {
        "name": "Old Age Pension",
        "min_age": 60,
        "max_age": None,
        "required_documents": ["aadhaar_card", "age_proof", "bank_passbook"],
        "income_limit": 100000,
        "description": "Monthly pension for senior citizens"
    },
    "ration_card": {
        "name": "Ration Card",
        "min_age": 18,
        "max_age": None,
        "required_documents": ["aadhaar_card", "address_proof", "income_certificate"],
        "income_limit": 300000,
        "description": "Subsidized food grains"
    },
    "driving_license": {
        "name": "Driving License",
        "min_age": 18,
        "max_age": None,
        "required_documents": ["aadhaar_card", "address_proof", "photo", "age_proof"],
        "income_limit": None,
        "description": "License to drive vehicles"
    },
    "birth_certificate": {
        "name": "Birth Certificate",
        "min_age": 0,
        "max_age": None,
        "required_documents": ["hospital_certificate", "parent_id", "address_proof"],
        "income_limit": None,
        "description": "Official birth record"
    },
    "income_certificate": {
        "name": "Income Certificate",
        "min_age": 18,
        "max_age": None,
        "required_documents": ["aadhaar_card", "salary_slip", "bank_statement"],
        "income_limit": None,
        "description": "Proof of annual income"
    },
    "caste_certificate": {
        "name": "Caste Certificate",
        "min_age": 0,
        "max_age": None,
        "required_documents": ["aadhaar_card", "address_proof", "caste_proof"],
        "income_limit": None,
        "description": "Official caste verification"
    },
    "domicile_certificate": {
        "name": "Domicile Certificate",
        "min_age": 18,
        "max_age": None,
        "required_documents": ["aadhaar_card", "address_proof", "residence_proof"],
        "income_limit": None,
        "description": "Proof of residence"
    }
}

def get_service_rules(service_type: str) -> Dict:
    rules = SERVICE_RULES.get(service_type)
    if not rules:
        return {"error": "Service type not found"}
    return rules

def check_eligibility(form_data: Dict) -> Dict:
    service_type = form_data.get("service_type", "")
    rules = SERVICE_RULES.get(service_type)
    
    if not rules:
        return {
            "eligible": False,
            "reasons": ["Invalid service type"]
        }
    
    eligible = True
    reasons = []
    
    age = form_data.get("age", 0)
    if age < rules["min_age"]:
        eligible = False
        reasons.append(f"Minimum age requirement: {rules['min_age']} years")
    
    if rules["max_age"] and age > rules["max_age"]:
        eligible = False
        reasons.append(f"Maximum age limit: {rules['max_age']} years")
    
    income = form_data.get("income")
    if rules["income_limit"] and income and income > rules["income_limit"]:
        eligible = False
        reasons.append(f"Income exceeds limit of ₹{rules['income_limit']}")
    
    documents = form_data.get("documents", [])
    missing_docs = [doc for doc in rules["required_documents"] if doc not in documents]
    if missing_docs:
        eligible = False
        reasons.append(f"Missing documents: {', '.join(missing_docs)}")
    
    if eligible:
        reasons.append("All eligibility criteria met")
    
    return {
        "eligible": eligible,
        "service_name": rules["name"],
        "reasons": reasons,
        "requirements": {
            "age": f"{rules['min_age']}+ years",
            "documents": rules["required_documents"],
            "income_limit": f"₹{rules['income_limit']}" if rules["income_limit"] else "No limit"
        }
    }

def get_all_services():
    return [
        {"value": key, "label": rules["name"]}
        for key, rules in SERVICE_RULES.items()
    ]
