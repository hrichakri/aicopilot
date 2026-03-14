import json
import re
from typing import Dict, List, Tuple

class ValidationEngine:
    def __init__(self, rules_file: str = "rules.json"):
        with open(rules_file, 'r') as f:
            self.rules = json.load(f)
        
        self.service_rules = self.rules['service_rules']
        self.validation_patterns = self.rules['validation_patterns']
        self.risk_weights = self.rules['risk_weights']
    
    def validate_application(self, application: Dict) -> Dict:
        """Main validation function"""
        errors = []
        suggestions = []
        risk_score = self.risk_weights['base_risk']
        
        # Extract application data
        name = application.get('name', '')
        age = application.get('age', 0)
        aadhaar = application.get('aadhaar', '')
        phone = application.get('phone', '')
        service_type = application.get('service_type', '')
        documents = application.get('documents', [])
        address = application.get('address', '')
        
        # Validate name
        if not name or len(name.strip()) < 3:
            errors.append("Name must be at least 3 characters")
            suggestions.append("💡 Enter full name as per government ID")
            risk_score += 5
        
        # Validate Aadhaar
        aadhaar_valid, aadhaar_error = self._validate_aadhaar(aadhaar)
        if not aadhaar_valid:
            errors.append(aadhaar_error)
            suggestions.append("💡 Aadhaar must be exactly 12 digits without spaces")
            risk_score += self.risk_weights['invalid_aadhaar']
        
        # Validate phone
        phone_valid, phone_error = self._validate_phone(phone)
        if not phone_valid:
            errors.append(phone_error)
            suggestions.append("💡 Phone must be exactly 10 digits")
            risk_score += self.risk_weights['invalid_phone']
        
        # Validate address
        if not address or len(address.strip()) < 10:
            errors.append("Address must be at least 10 characters")
            suggestions.append("💡 Include house number, street, area, city, and PIN code")
            risk_score += self.risk_weights['incomplete_address']
        
        # Validate service type and age
        if service_type and service_type in self.service_rules:
            age_valid, age_error = self._validate_age(age, service_type)
            if not age_valid:
                errors.append(age_error)
                suggestions.append(f"💡 {service_type.replace('_', ' ').title()} requires minimum age {self.service_rules[service_type]['minimum_age']}")
                risk_score += self.risk_weights['age_mismatch']
            
            # Validate documents
            doc_valid, doc_errors, missing_docs = self._validate_documents(documents, service_type)
            if not doc_valid:
                errors.extend(doc_errors)
                suggestions.append(f"💡 Required documents: {', '.join(missing_docs)}")
                risk_score += len(missing_docs) * self.risk_weights['missing_document']
        else:
            if not service_type:
                errors.append("Service type is required")
                suggestions.append("💡 Select the government service you want to apply for")
                risk_score += 10
        
        # Cap risk score at 100
        risk_score = min(risk_score, 100)
        
        # Determine validation status
        if risk_score < 30:
            validation_status = "valid"
        elif risk_score < 60:
            validation_status = "warning"
        else:
            validation_status = "high-risk"
        
        return {
            "errors": errors,
            "suggestions": suggestions,
            "risk_score": risk_score,
            "validation_status": validation_status,
            "is_valid": len(errors) == 0
        }
    
    def _validate_aadhaar(self, aadhaar: str) -> Tuple[bool, str]:
        """Validate Aadhaar number"""
        if not aadhaar:
            return False, "Aadhaar number is required"
        
        pattern = self.validation_patterns['aadhaar']
        if not re.match(pattern, aadhaar):
            return False, "Aadhaar must be exactly 12 digits"
        
        return True, ""
    
    def _validate_phone(self, phone: str) -> Tuple[bool, str]:
        """Validate phone number"""
        if not phone:
            return False, "Phone number is required"
        
        pattern = self.validation_patterns['phone']
        if not re.match(pattern, phone):
            return False, "Phone must be exactly 10 digits"
        
        return True, ""
    
    def _validate_age(self, age: int, service_type: str) -> Tuple[bool, str]:
        """Validate age based on service type"""
        if age <= 0:
            return False, "Age is required"
        
        if age > 120:
            return False, "Age must be less than 120"
        
        min_age = self.service_rules[service_type]['minimum_age']
        if age < min_age:
            return False, f"Age must be at least {min_age} for {service_type.replace('_', ' ')}"
        
        return True, ""
    
    def _validate_documents(self, documents: List[str], service_type: str) -> Tuple[bool, List[str], List[str]]:
        """Validate required documents"""
        required_docs = self.service_rules[service_type]['required_documents']
        
        if not documents:
            return False, ["No documents uploaded"], required_docs
        
        missing_docs = [doc for doc in required_docs if doc not in documents]
        
        if missing_docs:
            error_msg = f"Missing required documents: {', '.join([d.replace('_', ' ') for d in missing_docs])}"
            return False, [error_msg], missing_docs
        
        return True, [], []
    
    def get_service_rules(self, service_type: str) -> Dict:
        """Get rules for a specific service"""
        return self.service_rules.get(service_type, {})
