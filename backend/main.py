import sys
import os
import uuid
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import Optional

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

from backend.data.mock_patients import MOCK_PATIENTS, get_all_patients, get_patient
from backend.orchestrator.pipeline import run_pipeline
from backend.models import AnalyzeRequest

app = FastAPI(title="PolyCareAI - Multi-Agent Clinical Lab Interpretation Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "PolyCareAI Backend Running", "agents": 8}


@app.get("/api/patients")
def list_patients():
    return get_all_patients()


@app.get("/api/patients/{patient_id}")
def get_patient_detail(patient_id: str):
    patient = get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@app.post("/api/patients")
def create_patient(request: AnalyzeRequest):
    patient_id = f"p{uuid.uuid4().hex[:6]}"
    new_patient = {
        "id": patient_id,
        "name": request.patient_name or "New Patient",
        "age": request.patient_age or "",
        "gender": "",
        "room": request.patient_room or "",
        "dob": "",
        "status": "attention",
        "symptoms": request.symptoms or "",
        "raw_lab_text": request.raw_text or "",
        "labs": request.labs or {},
        "timestamp": "Now",
        "analysis": None,
    }
    MOCK_PATIENTS[patient_id] = new_patient
    return {"id": patient_id, "patient": new_patient}


@app.post("/api/analyze")
def analyze(request: AnalyzeRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY not configured. Please set it in backend/.env",
        )

    result = run_pipeline(
        raw_text=request.raw_text or "",
        symptoms=request.symptoms or "",
        labs_dict=request.labs,
    )

    # Save analysis back to the patient if patient_id is provided
    if request.patient_id and request.patient_id in MOCK_PATIENTS:
        MOCK_PATIENTS[request.patient_id]["analysis"] = result
        urgency = result.get("risk", {}).get("urgency", "attention")
        MOCK_PATIENTS[request.patient_id]["status"] = urgency

    return result


@app.post("/api/analyze/{patient_id}")
def analyze_patient(patient_id: str):
    patient = get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY not configured. Please set it in backend/.env",
        )

    result = run_pipeline(
        raw_text=patient.get("raw_lab_text", ""),
        symptoms=patient.get("symptoms", ""),
        labs_dict=patient.get("labs"),
    )
    MOCK_PATIENTS[patient_id]["analysis"] = result
    urgency = result.get("risk", {}).get("urgency", "attention")
    MOCK_PATIENTS[patient_id]["status"] = urgency
    return result


@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    symptoms: Optional[str] = Form(""),
    patient_name: Optional[str] = Form(""),
):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY not configured.",
        )

    result = run_pipeline(raw_text=text, symptoms=symptoms or "")

    patient_id = f"p{uuid.uuid4().hex[:6]}"
    MOCK_PATIENTS[patient_id] = {
        "id": patient_id,
        "name": patient_name or file.filename or "Uploaded Patient",
        "age": "",
        "gender": "",
        "room": "",
        "dob": "",
        "status": result.get("risk", {}).get("urgency", "attention"),
        "symptoms": symptoms or "",
        "raw_lab_text": text,
        "timestamp": "Now",
        "analysis": result,
    }

    return {"id": patient_id, "analysis": result}
