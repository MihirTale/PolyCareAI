from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class UrgencyLevel(str, Enum):
    STABLE = "stable"
    ATTENTION = "attention"
    URGENT = "urgent"


class AnalyzeRequest(BaseModel):
    raw_text: Optional[str] = None
    symptoms: Optional[str] = None
    labs: Optional[dict] = None
    patient_name: Optional[str] = None
    patient_age: Optional[str] = None
    patient_room: Optional[str] = None
    patient_id: Optional[str] = None


class LabValue(BaseModel):
    name: str
    value: str
    unit: str = ""
    ref_range: str = ""
    is_abnormal: bool = False
    category: str = ""


class LabParserOutput(BaseModel):
    labs: list[LabValue] = []
    raw_text_used: str = ""
    confidence: float = 0.0


class OrganLocalizationOutput(BaseModel):
    primary_system: str = ""
    secondary_systems: list[str] = []
    reasoning: str = ""
    confidence: float = 0.0


class DifferentialCondition(BaseModel):
    condition: str
    likelihood: str = ""
    supporting_evidence: list[str] = []
    uncertainty: str = ""


class DifferentialOutput(BaseModel):
    conditions: list[DifferentialCondition] = []
    reasoning: str = ""
    confidence: float = 0.0


class RiskOutput(BaseModel):
    urgency: UrgencyLevel = UrgencyLevel.STABLE
    explanation: str = ""
    key_factors: list[str] = []
    reasoning: str = ""
    confidence: float = 0.0


class GuidanceStep(BaseModel):
    category: str
    description: str
    rationale: str = ""


class ClinicalGuidanceOutput(BaseModel):
    general_categories: list[str] = []
    next_steps: list[GuidanceStep] = []
    monitoring: list[str] = []
    disclaimers: list[str] = []
    reasoning: str = ""
    confidence: float = 0.0


class Provider(BaseModel):
    name: str
    specialty: str
    address: str = ""
    phone: str = ""
    link: str = ""
    distance: str = ""


class ProviderDiscoveryOutput(BaseModel):
    providers: list[Provider] = []
    reasoning: str = ""
    confidence: float = 0.0


class LabFacility(BaseModel):
    name: str
    tests_available: list[str] = []
    address: str = ""
    phone: str = ""
    booking_link: str = ""
    turnaround: str = ""


class LabDiscoveryOutput(BaseModel):
    facilities: list[LabFacility] = []
    recommended_tests: list[str] = []
    reasoning: str = ""
    confidence: float = 0.0


class CommunicationOutput(BaseModel):
    resident_message: str = ""
    attending_summary: str = ""
    key_findings: list[str] = []
    reasoning: str = ""
    confidence: float = 0.0


class AgentTrace(BaseModel):
    agent_name: str
    input_summary: str
    output_summary: str
    reasoning: str = ""
    confidence: float = 0.0
    raw_output: dict = {}


class PipelineResult(BaseModel):
    lab_parser: dict = {}
    organ_localization: dict = {}
    differential: dict = {}
    risk: dict = {}
    clinical_guidance: dict = {}
    providers: dict = {}
    labs: dict = {}
    communication: dict = {}
    agent_traces: list[AgentTrace] = []


class PatientCase(BaseModel):
    id: str
    name: str
    age: str = ""
    gender: str = ""
    room: str = ""
    dob: str = ""
    status: UrgencyLevel = UrgencyLevel.STABLE
    symptoms: str = ""
    raw_lab_text: str = ""
    labs: dict = {}
    timestamp: str = ""
    analysis: Optional[PipelineResult] = None
