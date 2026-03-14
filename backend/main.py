from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
from validation_engine import ValidationEngine
from prediction_model import get_predictor
from database.mongo import applications_collection
import uvicorn
import shutil
import json
import re
import random
import string
from pathlib import Path
from datetime import datetime, timezone

UPLOADS_DIR = Path("uploads")
UPLOADS_DIR.mkdir(exist_ok=True)
 
app = FastAPI(
    title="CSC AI Co-Pilot Backend",
    description="Validation engine for CSC operator applications",
    version="1.0.0"
)

# CORS middleware — allow all origins so React dev server (any port) can connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,   # must be False when allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize validation engine and predictor
validator = ValidationEngine()
predictor = get_predictor()

# Pydantic models
class ApplicationRequest(BaseModel):
    name: str = ""
    age: int = 0
    aadhaar: str = ""
    phone: str = ""
    email: Optional[str] = ""
    address: str = ""
    service_type: str = ""
    income: Optional[float] = None
    documents: List[str] = []

class ValidationResponse(BaseModel):
    errors: List[str]
    suggestions: List[str]
    risk_score: int
    validation_status: str
    is_valid: bool

class PredictionResponse(BaseModel):
    rejection_probability: float
    risk_level: str
    prediction: str
    reason: str
    confidence: float

class SubmissionResponse(BaseModel):
    success: bool
    application_id: Optional[str] = None
    message: str

@app.post("/api/upload-document")
async def upload_document(file: UploadFile = File(...)):
    """Save uploaded file to uploads/ and return the filename"""
    dest = UPLOADS_DIR / file.filename
    try:
        with dest.open("wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File save failed: {e}")
    return {"filename": file.filename}


@app.post("/api/validate-offline")
def validate_offline(application: ApplicationRequest):
    """Rule-based validation using offline_rules.json — no AI model required"""
    try:
        with open("offline_rules.json") as f:
            rules_data = json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not load offline rules: {e}")

    app = application.dict()
    common = rules_data["common_validations"]
    service_rules = rules_data["offline_rules"].get(app["service_type"], {})

    errors, suggestions = [], []

    # Common field checks
    if len(app["name"].strip()) < common["name_min_length"]:
        errors.append("Name must be at least 3 characters")

    if not re.fullmatch(r"\d{12}", app["aadhaar"]):
        errors.append("Aadhaar must be exactly 12 digits")
        suggestions.append("Remove spaces or special characters from Aadhaar")

    if not re.fullmatch(r"\d{10}", app["phone"]):
        errors.append("Phone must be exactly 10 digits")
        suggestions.append("Enter a valid 10-digit mobile number without +91")

    if len(app["address"].strip()) < common["address_min_length"]:
        errors.append("Address must be at least 10 characters")

    if not app["service_type"]:
        errors.append("Service type is required")

    # Service-specific checks
    if service_rules:
        min_age = service_rules.get("min_age", 0)
        if min_age > 0 and app["age"] < min_age:
            errors.append(f"Minimum age for {app['service_type']} is {min_age}")
            suggestions.append(f"Applicant must be at least {min_age} years old")

        required_docs = service_rules.get("required_documents", [])
        missing = [d for d in required_docs if d not in app["documents"]]
        if missing:
            errors.append(f"Missing documents: {', '.join(missing)}")
            suggestions.append(f"Please upload: {', '.join(missing)}")
    elif app["service_type"]:
        errors.append(f"Unknown service type: {app['service_type']}")

    risk_score = min(10 + len(errors) * 15, 100)
    return {
        "is_valid": len(errors) == 0,
        "errors": errors,
        "suggestions": suggestions,
        "risk_score": risk_score,
    }


# Hardcoded demo credentials — replace with DB lookup for production
VALID_USERS = {"operator": "demo123", "admin": "admin123"}

@app.post("/api/login")
def login(credentials: dict):
    username = credentials.get("username", "")
    password = credentials.get("password", "")
    if VALID_USERS.get(username) == password:
        return {"success": True, "operator": username, "token": f"demo-token-{username}"}
    raise HTTPException(status_code=401, detail="Invalid credentials")


@app.get("/")
def read_root():
    return {
        "message": "CSC AI Co-Pilot Backend API",
        "version": "1.0.0",
        "status": "running"
    }

@app.post("/api/validate-application", response_model=ValidationResponse)
def validate_application(application: ApplicationRequest):
    """
    Validate application data and return errors, suggestions, and risk score
    """
    try:
        # Convert to dict
        app_data = application.dict()
        
        # Validate
        result = validator.validate_application(app_data)
        
        return ValidationResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict-rejection", response_model=PredictionResponse)
def predict_rejection(application: ApplicationRequest):
    """
    Predict rejection probability using AI model
    """
    try:
        # Convert to dict
        app_data = application.dict()
        
        # Get prediction
        result = predictor.predict(app_data)
        
        return PredictionResponse(**result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/submit-application", response_model=SubmissionResponse)
def submit_application(application: ApplicationRequest):
    try:
        app_data = application.dict()
        result = validator.validate_application(app_data)

        if not result['is_valid']:
            return SubmissionResponse(
                success=False,
                message=f"Validation failed: {len(result['errors'])} errors found"
            )

        app_id = f"APP-2024-{''.join(random.choices(string.digits, k=4))}"
        app_data["application_id"] = app_id
        app_data["status"] = "pending"
        app_data["risk_score"] = result.get("risk_score", 10)
        app_data["submitted_at"] = datetime.now(timezone.utc).isoformat()

        applications_collection.insert_one(app_data)
        return SubmissionResponse(success=True, application_id=app_id,
                                  message="Application submitted successfully")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/application-status/{application_id}")
def update_application_status(application_id: str, body: dict):
    status = body.get("status", "")
    if status not in ("pending", "approved", "rejected"):
        raise HTTPException(status_code=400, detail="Invalid status value")
    result = applications_collection.update_one(
        {"application_id": application_id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"success": True, "application_id": application_id, "status": status}


@app.get("/api/document/{filename}")
def get_document(filename: str):
    path = UPLOADS_DIR / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(path), filename=filename)
    
@app.get("/api/service-rules/{service_type}")
def get_service_rules(service_type: str):
    """
    Get validation rules for a specific service type
    """
    rules = validator.get_service_rules(service_type)
    if not rules:
        raise HTTPException(status_code=404, detail="Service type not found")
    return {"service_type": service_type, "rules": rules}


@app.get("/api/dashboard-stats")
def get_dashboard_stats():
    try:
        total     = applications_collection.count_documents({})
        high_risk = applications_collection.count_documents({"risk_score": {"$gte": 60}})
        submitted = applications_collection.count_documents({"status": "approved"})
        pending   = applications_collection.count_documents({"status": "pending"})
    except Exception:
        total, high_risk, submitted, pending = 0, 0, 0, 0
    return {"total_applications": total, "high_risk": high_risk,
            "submitted": submitted, "pending": pending}


@app.get("/api/dashboard-analytics")
def get_dashboard_analytics():
    try:
        total    = applications_collection.count_documents({})
        pending  = applications_collection.count_documents({"status": "pending"})
        approved = applications_collection.count_documents({"status": "approved"})
        rejected = applications_collection.count_documents({"status": "rejected"})
        high_risk = applications_collection.count_documents({"risk_score": {"$gte": 60}})

        # Applications per service type
        service_pipeline = [
            {"$group": {"_id": "$service_type", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}
        ]
        by_service = [
            {"service": (r["_id"] or "unknown").replace("_", " ").title(), "count": r["count"]}
            for r in applications_collection.aggregate(service_pipeline)
        ]

        # Daily counts (last 7 days from submitted_at field)
        daily_pipeline = [
            {"$match": {"submitted_at": {"$exists": True}}},
            {"$addFields": {"day": {"$substr": ["$submitted_at", 0, 10]}}},
            {"$group": {"_id": "$day", "count": {"$sum": 1}}},
            {"$sort": {"_id": 1}},
            {"$limit": 7}
        ]
        daily = [{"date": r["_id"], "count": r["count"]}
                 for r in applications_collection.aggregate(daily_pipeline)]

    except Exception:
        total = pending = approved = rejected = high_risk = 0
        by_service, daily = [], []

    return {
        "total": total, "pending": pending, "approved": approved,
        "rejected": rejected, "high_risk": high_risk,
        "by_service": by_service, "daily": daily
    }


@app.get("/api/applications")
def get_applications():
    """Fetch all applications from MongoDB"""
    try:
        docs = list(applications_collection.find({}, {"_id": 0}))
        return {"applications": docs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "CSC AI Co-Pilot Backend"}


# ---------------------------------------------------------------------------
# AI Assistant
# ---------------------------------------------------------------------------

def _load_json(path: str) -> dict:
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def _intent(msg: str) -> str:
    """Simple keyword-based intent classifier."""
    m = msg.lower()
    if any(k in m for k in ["app-", "application", "status", "check app"]):
        return "app_status"
    if any(k in m for k in ["missing", "document missing", "which doc", "what doc"]):
        return "missing_docs"
    if any(k in m for k in ["eligible", "eligibility", "qualify", "can i apply"]):
        return "eligibility"
    if any(k in m for k in ["suggest", "improve", "reduce rejection", "tip", "advice"]):
        return "suggestions"
    if any(k in m for k in ["document", "docs", "required", "need", "scheme",
                             "pension", "scholarship", "ration", "driving",
                             "birth", "income", "caste", "domicile"]):
        return "scheme_docs"
    return "general"


def _extract_app_id(msg: str) -> Optional[str]:
    match = re.search(r"APP-\d{4}-\d{4}", msg.upper())
    return match.group(0) if match else None


def _extract_service(msg: str) -> Optional[str]:
    services = ["pension", "scholarship", "ration", "ration_card",
                "driving_license", "driving", "birth_certificate", "birth",
                "income_certificate", "income", "caste_certificate", "caste",
                "domicile_certificate", "domicile"]
    m = msg.lower()
    for s in services:
        if s in m:
            # normalise aliases
            if s in ("ration", "ration_card"):         return "ration_card"
            if s in ("driving", "driving_license"):    return "driving_license"
            if s in ("birth", "birth_certificate"):    return "birth_certificate"
            if s in ("income", "income_certificate"):  return "income_certificate"
            if s in ("caste", "caste_certificate"):    return "caste_certificate"
            if s in ("domicile", "domicile_certificate"): return "domicile_certificate"
            return s
    return None


@app.post("/api/assistant")
def assistant(body: dict):
    message = body.get("message", "").strip()
    if not message:
        return {"reply": "Please type a message.", "items": [], "intent": "general"}

    intent = _intent(message)
    rules   = _load_json("offline_rules.json").get("offline_rules", {})
    services = _load_json("data/csc_services.json")

    # ── 1. Application status ────────────────────────────────────────────────
    if intent == "app_status":
        app_id = _extract_app_id(message)
        if not app_id:
            return {"reply": "Please include the Application ID (e.g. APP-2024-1234).",
                    "items": [], "intent": intent}
        try:
            doc = applications_collection.find_one({"application_id": app_id}, {"_id": 0})
        except Exception:
            doc = None
        if not doc:
            return {"reply": f"No application found with ID {app_id}.",
                    "items": [], "intent": intent}
        status     = doc.get("status", "unknown").capitalize()
        risk       = doc.get("risk_score", "N/A")
        service    = doc.get("service_type", "N/A").replace("_", " ").title()
        name       = doc.get("name", "N/A")
        submitted  = doc.get("submitted_at", "N/A")[:10] if doc.get("submitted_at") else "N/A"
        return {
            "reply": f"Application {app_id} found.",
            "items": [
                f"👤 Applicant : {name}",
                f"🏷️  Service   : {service}",
                f"📋 Status    : {status}",
                f"⚠️  Risk Score: {risk}%",
                f"📅 Submitted : {submitted}",
            ],
            "intent": intent,
        }

    # ── 2. Missing documents ─────────────────────────────────────────────────
    if intent == "missing_docs":
        app_id = _extract_app_id(message)
        service = _extract_service(message)

        if app_id:
            try:
                doc = applications_collection.find_one({"application_id": app_id}, {"_id": 0})
            except Exception:
                doc = None
            if not doc:
                return {"reply": f"Application {app_id} not found.",
                        "items": [], "intent": intent}
            service = doc.get("service_type", "")
            uploaded = [d.lower().replace(" ", "_") for d in doc.get("documents", [])]
            rule = rules.get(service, {})
            required = rule.get("required_documents", [])
            missing = [r for r in required if r not in uploaded]
            if not missing:
                return {"reply": f"✅ All required documents are present for {app_id}.",
                        "items": [], "intent": intent}
            return {
                "reply": f"Missing documents for {app_id} ({service.replace('_',' ').title()}):",
                "items": [f"❌ {d.replace('_', ' ').title()}" for d in missing],
                "intent": intent,
            }

        if service:
            rule = rules.get(service, {})
            required = rule.get("required_documents", [])
            return {
                "reply": f"Required documents for {service.replace('_',' ').title()}:",
                "items": [f"📄 {d.replace('_', ' ').title()}" for d in required],
                "intent": intent,
            }

        return {"reply": "Please mention an Application ID or service name.",
                "items": [], "intent": intent}

    # ── 3. Eligibility check ─────────────────────────────────────────────────
    if intent == "eligibility":
        service = _extract_service(message)
        app_id  = _extract_app_id(message)

        # Try to get age from DB if app_id given
        age = None
        if app_id:
            try:
                doc = applications_collection.find_one({"application_id": app_id}, {"_id": 0})
                if doc:
                    age = doc.get("age")
                    service = service or doc.get("service_type")
            except Exception:
                pass

        if not service:
            return {"reply": "Please mention the service name (e.g. pension, ration card).",
                    "items": [], "intent": intent}

        rule = rules.get(service, {})
        min_age    = rule.get("min_age", 0)
        income_lim = rule.get("income_limit")
        items = [
            f"📋 Service   : {service.replace('_',' ').title()}",
            f"🎂 Min Age   : {min_age} years",
        ]
        if income_lim:
            items.append(f"💰 Income Limit: ₹{income_lim:,}")

        verdict = ""
        if age is not None:
            if age >= min_age:
                verdict = f"✅ Applicant (age {age}) IS eligible."
            else:
                verdict = f"❌ Applicant (age {age}) is NOT eligible — minimum age is {min_age}."
            items.append(verdict)

        return {
            "reply": f"Eligibility rules for {service.replace('_',' ').title()}:",
            "items": items,
            "intent": intent,
        }

    # ── 4. Scheme documents ──────────────────────────────────────────────────
    if intent == "scheme_docs":
        service = _extract_service(message)

        # Try csc_services.json first (has scholarship etc.)
        svc_key = service.replace("_card","").replace("_certificate","").replace("_license","") if service else ""
        svc_data = services.get(svc_key) or services.get(service, {})

        if svc_data:
            docs = svc_data.get("documents", [])
            elig = svc_data.get("eligibility", "")
            items = [f"📄 {d}" for d in docs]
            if elig:
                items.append(f"ℹ️  Eligibility: {elig}")
            return {
                "reply": f"Documents required for {(svc_key or service or 'this service').replace('_',' ').title()}:",
                "items": items,
                "intent": intent,
            }

        # Fallback to offline_rules
        if service and service in rules:
            required = rules[service].get("required_documents", [])
            return {
                "reply": f"Documents required for {service.replace('_',' ').title()}:",
                "items": [f"📄 {d.replace('_',' ').title()}" for d in required],
                "intent": intent,
            }

        # List all available services
        all_services = list(set(list(services.keys()) + list(rules.keys())))
        return {
            "reply": "Please specify a service. Available services:",
            "items": [f"• {s.replace('_',' ').title()}" for s in sorted(all_services)],
            "intent": intent,
        }

    # ── 5. Smart suggestions ─────────────────────────────────────────────────
    if intent == "suggestions":
        app_id = _extract_app_id(message)
        tips = []
        if app_id:
            try:
                doc = applications_collection.find_one({"application_id": app_id}, {"_id": 0})
            except Exception:
                doc = None
            if doc:
                service  = doc.get("service_type", "")
                uploaded = [d.lower().replace(" ", "_") for d in doc.get("documents", [])]
                rule     = rules.get(service, {})
                required = rule.get("required_documents", [])
                missing  = [r for r in required if r not in uploaded]
                age      = doc.get("age", 0)
                min_age  = rule.get("min_age", 0)
                risk     = doc.get("risk_score", 0)

                if missing:
                    tips.append(f"📎 Upload missing docs: {', '.join(d.replace('_',' ').title() for d in missing)}")
                if min_age and age < min_age:
                    tips.append(f"🎂 Age {age} is below minimum {min_age} — verify or change service type")
                if risk and risk >= 60:
                    tips.append("⚠️  High risk score — review all fields before submission")
                if not doc.get("aadhaar") or len(str(doc.get("aadhaar",""))) != 12:
                    tips.append("🪪 Verify Aadhaar number is exactly 12 digits")
                if not doc.get("phone") or len(str(doc.get("phone",""))) != 10:
                    tips.append("📱 Verify phone number is exactly 10 digits")
                if not tips:
                    tips.append("✅ Application looks good — safe to submit!")
                return {"reply": f"Suggestions for {app_id}:",
                        "items": tips, "intent": intent}

        # Generic tips
        return {
            "reply": "Top tips to reduce application rejection:",
            "items": [
                "🪪 Aadhaar must be exactly 12 digits",
                "📱 Phone must be exactly 10 digits",
                "📎 Upload ALL required documents before submitting",
                "🎂 Verify applicant age meets service minimum",
                "🏠 Address must include PIN code (min 10 chars)",
                "✍️  Name must match government ID exactly",
            ],
            "intent": intent,
        }

    # ── 6. General / fallback ────────────────────────────────────────────────
    return {
        "reply": "I can help you with:",
        "items": [
            "🔍 Check application status  — e.g. 'Check APP-2024-1234'",
            "📄 Required documents        — e.g. 'pension documents'",
            "❌ Missing documents         — e.g. 'missing docs APP-2024-1234'",
            "✅ Eligibility check         — e.g. 'eligible for pension'",
            "💡 Smart suggestions         — e.g. 'suggest improvements'",
        ],
        "intent": "general",
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
