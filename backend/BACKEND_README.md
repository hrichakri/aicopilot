# 🚀 CSC AI Co-Pilot Backend - Validation Engine

## 📁 Project Structure

```
backend/
├── main.py                  # FastAPI application
├── validation_engine.py     # Validation logic
├── rules.json              # Validation rules
├── requirements.txt        # Python dependencies
├── test_backend.py         # API test script
└── README.md              # This file
```

---

## ✅ Features Implemented

### 1. **FastAPI Server**
- RESTful API with automatic documentation
- CORS enabled for frontend integration
- Running on `http://localhost:8000`

### 2. **Validation Engine**
- Aadhaar validation (exactly 12 digits)
- Phone validation (exactly 10 digits)
- Age eligibility checking
- Service-specific document validation
- Risk score calculation

### 3. **Service Rules**
Configured for 7 government services:
- **Pension**: Min age 60, requires 4 documents
- **Ration Card**: Min age 18, requires 3 documents
- **Driving License**: Min age 18, requires 3 documents
- **Birth Certificate**: Min age 0, requires 2 documents
- **Income Certificate**: Min age 18, requires 2 documents
- **Caste Certificate**: Min age 18, requires 2 documents
- **Domicile Certificate**: Min age 18, requires 2 documents

### 4. **Risk Scoring**
- Base risk: 10%
- Invalid Aadhaar: +20%
- Invalid phone: +10%
- Age mismatch: +30%
- Missing document: +8% each
- Incomplete address: +12%

### 5. **Validation Status**
- **Valid**: Risk < 30%
- **Warning**: Risk 30-60%
- **High-risk**: Risk > 60%

---

## 🔧 Installation

### Step 1: Create Virtual Environment
```bash
cd backend
python -m venv venv
```

### Step 2: Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

---

## 🚀 Running the Server

### Start the FastAPI server:
```bash
python main.py
```

Server will start at: **http://localhost:8000**

### Access API Documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 📡 API Endpoints

### 1. **Root Endpoint**
```
GET /
```
Returns API information and status.

**Response:**
```json
{
  "message": "CSC AI Co-Pilot Backend API",
  "version": "1.0.0",
  "status": "running"
}
```

---

### 2. **Validate Application**
```
POST /api/validate-application
```

**Request Body:**
```json
{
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
```

**Response:**
```json
{
  "errors": [],
  "suggestions": [],
  "risk_score": 10,
  "validation_status": "valid",
  "is_valid": true
}
```

**Example with Errors:**
```json
{
  "errors": [
    "Aadhaar must be exactly 12 digits",
    "Age must be at least 60 for pension",
    "Missing required documents: bank_passbook, income_certificate"
  ],
  "suggestions": [
    "💡 Aadhaar must be exactly 12 digits without spaces",
    "💡 Pension requires minimum age 60",
    "💡 Required documents: bank_passbook, income_certificate"
  ],
  "risk_score": 78,
  "validation_status": "high-risk",
  "is_valid": false
}
```

---

### 3. **Submit Application**
```
POST /api/submit-application
```

**Request Body:** Same as validate-application

**Response (Success):**
```json
{
  "success": true,
  "application_id": "APP-2024-1234",
  "message": "Application submitted successfully"
}
```

**Response (Validation Failed):**
```json
{
  "success": false,
  "application_id": null,
  "message": "Validation failed: 3 errors found"
}
```

---

### 4. **Get Service Rules**
```
GET /api/service-rules/{service_type}
```

**Example:**
```
GET /api/service-rules/pension
```

**Response:**
```json
{
  "service_type": "pension",
  "rules": {
    "minimum_age": 60,
    "required_documents": [
      "age_proof",
      "bank_passbook",
      "address_proof",
      "income_certificate"
    ]
  }
}
```

---

### 5. **Health Check**
```
GET /api/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "CSC AI Co-Pilot Backend"
}
```

---

## 🧪 Testing the API

### Using the Test Script:
```bash
python test_backend.py
```

This will run automated tests for all endpoints.

### Using cURL:

**Validate Application:**
```bash
curl -X POST "http://localhost:8000/api/validate-application" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rajesh Kumar",
    "age": 65,
    "aadhaar": "123456789012",
    "phone": "9876543210",
    "address": "123 Main Street, Delhi, 110001",
    "service_type": "pension",
    "documents": ["age_proof", "bank_passbook", "address_proof", "income_certificate"]
  }'
```

### Using Postman:
1. Import the API endpoints
2. Set base URL: `http://localhost:8000`
3. Test each endpoint with sample data

---

## 📋 Validation Rules

### Aadhaar Number
- **Rule**: Exactly 12 digits
- **Pattern**: `^\d{12}$`
- **Error**: "Aadhaar must be exactly 12 digits"
- **Risk**: +20%

### Phone Number
- **Rule**: Exactly 10 digits
- **Pattern**: `^\d{10}$`
- **Error**: "Phone must be exactly 10 digits"
- **Risk**: +10%

### Age Validation
- **Rule**: Must meet service minimum age
- **Examples**:
  - Pension: ≥ 60 years
  - Driving License: ≥ 18 years
  - Ration Card: ≥ 18 years
- **Error**: "Age must be at least {min_age} for {service}"
- **Risk**: +30%

### Document Validation
- **Rule**: All required documents must be present
- **Service-specific requirements**
- **Error**: "Missing required documents: {list}"
- **Risk**: +8% per missing document

### Address Validation
- **Rule**: Minimum 10 characters
- **Error**: "Address must be at least 10 characters"
- **Risk**: +12%

---

## 🎯 Risk Score Calculation

```python
risk_score = base_risk (10%)
           + invalid_aadhaar (20%)
           + invalid_phone (10%)
           + age_mismatch (30%)
           + missing_docs (8% each)
           + incomplete_address (12%)

# Capped at 100%
```

**Example:**
- Base: 10%
- Invalid Aadhaar: +20%
- Age 55 (pension requires 60): +30%
- Missing 2 documents: +16%
- **Total: 76% → HIGH RISK**

---

## 📊 Service Rules Configuration

Edit `rules.json` to modify validation rules:

```json
{
  "service_rules": {
    "pension": {
      "minimum_age": 60,
      "required_documents": [
        "age_proof",
        "bank_passbook",
        "address_proof",
        "income_certificate"
      ]
    }
  }
}
```

---

## 🔌 Frontend Integration

### Update Frontend API URL:

In `ApplicationForm.js`:
```javascript
const response = await axios.post(
  'http://localhost:8000/api/validate-application',
  formData
);
```

### CORS Configuration:
Backend already configured to accept requests from:
- `http://localhost:3000`
- `http://localhost:3001`

---

## 🐛 Troubleshooting

### Port 8000 Already in Use:
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### Module Not Found:
```bash
pip install -r requirements.txt
```

### CORS Errors:
Check that frontend URL is in `allow_origins` list in `main.py`.

---

## 📝 Example Test Cases

### Test Case 1: Valid Pension Application
```json
{
  "name": "Rajesh Kumar",
  "age": 65,
  "aadhaar": "123456789012",
  "phone": "9876543210",
  "address": "123 Main Street, Delhi, 110001",
  "service_type": "pension",
  "documents": ["age_proof", "bank_passbook", "address_proof", "income_certificate"]
}
```
**Expected**: `risk_score: 10`, `validation_status: "valid"`

### Test Case 2: Invalid Pension Application
```json
{
  "name": "R",
  "age": 55,
  "aadhaar": "12345",
  "phone": "98765",
  "address": "Delhi",
  "service_type": "pension",
  "documents": []
}
```
**Expected**: `risk_score: 90+`, `validation_status: "high-risk"`

### Test Case 3: Ration Card Application
```json
{
  "name": "Priya Sharma",
  "age": 28,
  "aadhaar": "987654321098",
  "phone": "9123456789",
  "address": "456 Park Avenue, Mumbai, 400001",
  "service_type": "ration_card",
  "documents": ["address_proof", "income_certificate", "photo"]
}
```
**Expected**: `risk_score: 10`, `validation_status: "valid"`

---

## 🚀 Deployment

### Local Development:
```bash
python main.py
```

### Production (with Gunicorn):
```bash
pip install gunicorn
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Docker:
```dockerfile
FROM python:3.9
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "main.py"]
```

---

## 📚 API Documentation

Once the server is running, visit:
- **Interactive Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

---

## ✅ Checklist

- [x] FastAPI server setup
- [x] Validation engine implementation
- [x] Rules JSON configuration
- [x] Aadhaar validation (12 digits)
- [x] Phone validation (10 digits)
- [x] Age eligibility checking
- [x] Document validation
- [x] Risk score calculation
- [x] CORS configuration
- [x] API endpoints
- [x] Test script
- [x] Documentation

---

## 🎉 Ready to Use!

Your backend validation engine is ready. Start the server and test it:

```bash
# Terminal 1: Start backend
cd backend
python main.py

# Terminal 2: Run tests
python test_backend.py

# Terminal 3: Start frontend
cd frontend
npm start
```

---

**Made with ❤️ for CSC Operators**
