import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Send,
  ArrowUpRight,
  Shield,
  History,
  Pill,
  ArrowRight,
  DollarSign,
  Clock,
  Activity,
  FileText,
  Syringe,
  Stethoscope,
  Cpu,
  Bell,
  CalendarDays,
  ChevronRight,
  FileCheck,
  Copy,
  Download,
  AlertTriangle,
  CheckCircle,
  Scale,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import LabTable from '../components/LabTable';
import AgentCard from '../components/AgentCard';
import AgentFlowChart from '../components/AgentFlowChart';
import AuditTrail from '../components/AuditTrail';
import { getPatient } from '../services/api';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCommTab, setActiveCommTab] = useState('resident');
  const [residentMsg, setResidentMsg] = useState('');
  const [attendingMsg, setAttendingMsg] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [claimText, setClaimText] = useState('');
  const [claimGenerated, setClaimGenerated] = useState(false);
  const [appealText, setAppealText] = useState('');
  const [appealGenerated, setAppealGenerated] = useState(false);
  const [appealCopied, setAppealCopied] = useState(false);
  const [claimCopied, setClaimCopied] = useState(false);
  const [claimStep, setClaimStep] = useState('coverage'); // coverage -> claim -> denied -> appeal
  const [appealHistory, setAppealHistory] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getPatient(id);
        if (location.state?.analysisOverride) {
          data.analysis = location.state.analysisOverride;
        }
        setPatient(data);
        if (data.analysis?.communication) {
          setResidentMsg(data.analysis.communication.resident_message || '');
          setAttendingMsg(data.analysis.communication.attending_summary || '');
        }
      } catch {
        setPatient(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-sm text-on-surface-variant">Loading patient data...</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-sm text-on-surface-variant">Patient not found</div>
      </div>
    );
  }

  const a = patient.analysis || {};
  const labs = a.lab_parser?.labs || [];
  const organ = a.organ_localization || {};
  const diff = a.differential || {};
  const risk = a.risk || {};
  const guidance = a.clinical_guidance || {};
  const providers = a.providers || {};
  const labDisc = a.labs || {};
  const comm = a.communication || {};
  const traces = a.agent_traces || [];
  const history = a.history || [];
  const medications = a.medications || [];

  const primaryCondition = diff.conditions?.[0];
  const nextBestStep = guidance.next_steps?.[0];

  const SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: 'History' },
    { id: 'medications', label: 'Medications' },
    { id: 'communication', label: 'Communication' },
    { id: 'appeal', label: 'Claim Appeal' },
    { id: 'nextsteps', label: 'Next Steps' },
    { id: 'agents', label: 'Multi-Agent Panel' },
  ];

  // Build coverage items from diagnostics, medications, and labs
  const coverageItems = [
    ...medications.map((m) => ({
      item: m.name,
      type: 'Medication',
      cost: m.providers?.[0]?.price || null,
      category: m.category || 'Prescription',
      covered: Math.random() > 0.3, // Simulated coverage status
    })),
    ...(labDisc.recommended_tests || []).map((t) => ({
      item: t,
      type: 'Lab Test',
      cost: Math.round(50 + Math.random() * 300),
      category: 'Diagnostic',
      covered: Math.random() > 0.4,
    })),
    ...(guidance.next_steps || []).filter((s) => s.category === 'Imaging' || s.category === 'Procedure').map((s) => ({
      item: s.description,
      type: s.category,
      cost: Math.round(200 + Math.random() * 2000),
      category: s.category,
      covered: Math.random() > 0.5,
    })),
  ];

  const coveredItems = coverageItems.filter((c) => c.covered);
  const uncoveredItems = coverageItems.filter((c) => !c.covered);
  const totalCovered = coveredItems.reduce((s, c) => s + (c.cost || 0), 0);
  const totalUncovered = uncoveredItems.reduce((s, c) => s + (c.cost || 0), 0);

  const generateInsuranceClaim = () => {
    const condition = primaryCondition?.condition || 'the diagnosed condition';
    const riskLevel = risk.urgency || 'elevated';
    const labEvidence = labs
      .filter((l) => l.flag === 'abnormal' || l.flag === 'critical')
      .map((l) => `${l.test_name}: ${l.value} ${l.unit} (ref: ${l.reference_range}, flagged ${l.flag})`)
      .join('\n    - ');
    const nextSteps = (guidance.next_steps || [])
      .slice(0, 5)
      .map((s) => `${s.category}: ${s.description}`)
      .join('\n    - ');
    const medList = medications
      .map((m) => `${m.name} (${m.category}) — $${m.providers?.[0]?.price?.toFixed(2) || 'N/A'}`)
      .join('\n    - ');

    const claim = `INSURANCE CLAIM SUBMISSION — ${patient.name}
Claim ID: CLM-${Date.now().toString(36).toUpperCase()}
Date: ${new Date().toLocaleDateString()}
Patient: ${patient.name} | ${patient.age}${patient.gender} | Room ${patient.room}
Primary Diagnosis: ${condition}
Risk Classification: ${riskLevel.toUpperCase()}

SECTION 1: CLINICAL SUMMARY
${patient.symptoms}

SECTION 2: LABORATORY FINDINGS
    - ${labEvidence || 'See attached lab report.'}

SECTION 3: PRESCRIBED TREATMENTS & MEDICATIONS
    - ${medList || 'No medications currently suggested.'}

SECTION 4: RECOMMENDED DIAGNOSTIC PROCEDURES
    - ${nextSteps || 'See attached clinical guidance.'}

SECTION 5: ESTIMATED COSTS
  Covered services:     $${totalCovered.toFixed(2)}
  Uncovered/Pending:    $${totalUncovered.toFixed(2)}
  Total estimated:      $${(totalCovered + totalUncovered).toFixed(2)}

SECTION 6: MEDICAL NECESSITY JUSTIFICATION
The above services are medically necessary for the diagnosis and treatment of ${condition}. The patient presents with ${riskLevel} risk classification based on clinical assessment. Delayed treatment poses significant risk of adverse outcomes.

Submitted by:
[Treating Physician Name]
[Facility Name]
[NPI Number]

---
Generated with PolyCare.ai clinical decision support.`;

    setClaimText(claim);
    setClaimGenerated(true);
    setClaimStep('claim');
  };

  const simulateDenial = () => {
    setClaimStep('denied');
  };

  const generateAppealLetter = () => {
    const condition = primaryCondition?.condition || 'the diagnosed condition';
    const labEvidence = labs
      .filter((l) => l.flag === 'abnormal' || l.flag === 'critical')
      .map((l) => `${l.test_name}: ${l.value} ${l.unit} (ref: ${l.reference_range}, flagged ${l.flag})`)
      .join('\n    - ');
    const riskLevel = risk.urgency || 'elevated';
    const nextSteps = (guidance.next_steps || [])
      .slice(0, 3)
      .map((s) => `${s.category}: ${s.description}`)
      .join('\n    - ');
    const citations = (diff.conditions || [])
      .flatMap((c) => c.citations || [])
      .filter(Boolean)
      .slice(0, 5)
      .join('\n    - ');

    const letter = `INSURANCE CLAIM APPEAL — ${patient.name}
Appeal ID: APL-${Date.now().toString(36).toUpperCase()}
Date: ${new Date().toLocaleDateString()}
Patient: ${patient.name} | ${patient.age}${patient.gender} | Room ${patient.room}
Primary Diagnosis: ${condition}
Risk Classification: ${riskLevel.toUpperCase()}
Original Claim: ${claimText.match(/Claim ID: ([\w-]+)/)?.[1] || 'N/A'}

To Whom It May Concern,

I am writing to formally appeal the denial of coverage for ${patient.name} regarding treatment for ${condition}. This appeal is supported by comprehensive clinical evidence compiled through our multi-agent AI diagnostic pipeline.

DENIAL REASON ANALYSIS:
The original claim was likely denied due to insufficient documentation of medical necessity and/or missing clinical evidence linking the requested services to the patient's diagnosis. This appeal addresses each potential denial reason below.

1. MEDICAL NECESSITY — CLINICAL PRESENTATION
${patient.symptoms}
The above symptoms, combined with a ${riskLevel.toUpperCase()} risk classification, establish clear medical necessity for the requested services.

2. CLINICAL EVIDENCE — LABORATORY FINDINGS
The following abnormal laboratory values directly support the diagnosis:
    - ${labEvidence || 'See attached lab report for full results.'}
These values are outside normal reference ranges and are clinically significant indicators of ${condition}.

3. RISK ASSESSMENT & URGENCY
Our clinical risk assessment classifies this case as ${riskLevel.toUpperCase()} priority.
${risk.summary || 'Immediate intervention is recommended to prevent clinical deterioration.'}
Delayed treatment significantly increases the risk of adverse patient outcomes.

4. TREATMENT PLAN — ADDRESSING COVERAGE GAPS
The following services were denied but are medically necessary:
${uncoveredItems.map((u) => `    - ${u.item} (${u.type}) — Est. $${u.cost?.toFixed(2) || 'N/A'}`).join('\n') || '    - All requested services require coverage review.'}

5. SUPPORTING MEDICAL LITERATURE
    - ${citations || 'Citations available upon request from treating physician.'}

6. POLICY CROSS-REFERENCE
The requested services fall within standard coverage criteria for ${condition} as defined by:
    - AMA CPT coding guidelines for diagnostic procedures
    - CMS National Coverage Determination (NCD) criteria
    - Peer-reviewed clinical practice guidelines (see citations above)

7. CONCLUSION
The clinical evidence clearly demonstrates that all requested services meet medical necessity criteria. We respectfully request an expedited review and reversal of the denial.

Sincerely,
[Treating Physician Name]
[Facility Name]
[Contact Information]

---
This appeal was generated with AI-assisted clinical decision support (PolyCare.ai).
All clinical findings require verification by the treating physician before submission.`;

    setAppealText(letter);
    setAppealGenerated(true);
    setClaimStep('appeal');

    // Add to appeal history
    setAppealHistory((prev) => [
      {
        id: `APL-${Date.now().toString(36).toUpperCase()}`,
        date: new Date().toLocaleDateString(),
        status: 'Submitted',
        condition: condition,
        coveredAmount: totalCovered,
        disputedAmount: totalUncovered,
      },
      ...prev,
    ]);
  };

  const AGENT_DATA_MAP = {
    'Lab Parser Agent': a.lab_parser,
    'Organ Localization Agent': a.organ_localization,
    'Differential Agent': a.differential,
    'Risk Agent': a.risk,
    'Clinical Guidance Agent': a.clinical_guidance,
    'Provider Discovery Agent': a.providers,
    'Lab Discovery Agent': a.labs,
    'Communication Agent': a.communication,
  };

  return (
    <div className="h-full overflow-auto">
      {/* Header */}
      <div className="bg-white border-b border-border px-6 py-4">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface mb-3"
        >
          <ArrowLeft size={16} /> Back to Census
        </button>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-on-surface">{patient.name}</h1>
            <StatusBadge status={patient.status} />
          </div>
          <div className="flex items-center gap-1 text-xs text-on-surface-variant">
            <Shield size={14} />
            <span>AI Assisted</span>
          </div>
        </div>
        <p className="text-sm text-on-surface-variant mt-1">
          {patient.age}{patient.gender} · Room {patient.room}
          {patient.dob && ` · DOB: ${patient.dob}`}
        </p>

        {/* Section tabs */}
        <div className="flex gap-1 mt-4 -mb-4">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                activeSection === s.id
                  ? 'bg-surface text-primary-container border border-border border-b-surface -mb-px'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* OVERVIEW SECTION */}
        {activeSection === 'overview' && (
          <div className="flex gap-6">
            <div className="flex-1 space-y-6">
              {/* Symptoms */}
              <div className="bg-white rounded-lg border border-border p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={16} className="text-primary-container" />
                  <h3 className="text-sm font-semibold text-on-surface">Presenting Symptoms</h3>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">{patient.symptoms}</p>
              </div>

              {/* Lab Results */}
              <div className="bg-white rounded-lg border border-border p-5">
                <h3 className="text-base font-semibold text-on-surface mb-4">Recent Lab Results</h3>
                <LabTable labs={labs} />
              </div>

              {/* Next Best Step */}
              {nextBestStep && (
                <div className="bg-white rounded-lg border-l-4 border-l-success border border-border p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <ChevronRight size={16} className="text-success" />
                    <h3 className="text-sm font-semibold text-on-surface">Next Best Step</h3>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-stable-bg text-stable-text rounded ml-auto">
                      AI RECOMMENDED
                    </span>
                  </div>
                  <div className="bg-success-bg/50 rounded-lg p-3 mb-3">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-primary-container/10 text-primary-container rounded">
                      {nextBestStep.category}
                    </span>
                    <p className="text-sm font-medium text-on-surface mt-1.5">{nextBestStep.description}</p>
                    {nextBestStep.rationale && (
                      <p className="text-xs text-on-surface-variant mt-1">
                        <strong>Rationale:</strong> {nextBestStep.rationale}
                      </p>
                    )}
                  </div>
                  {guidance.next_steps?.length > 1 && (
                    <div>
                      <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Also Consider</p>
                      <div className="space-y-1.5">
                        {guidance.next_steps.slice(1, 3).map((step, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-on-surface-variant">
                            <ArrowRight size={12} className="text-outline shrink-0" />
                            <span><strong>{step.category}:</strong> {step.description}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => setActiveSection('nextsteps')}
                    className="mt-3 text-xs font-semibold text-primary-container hover:underline"
                  >
                    View all next steps →
                  </button>
                  <p className="text-[10px] text-outline mt-2">
                    ⚠️ AI suggestion — requires clinician confirmation before action.
                  </p>
                </div>
              )}
            </div>

            {/* AI Diagnostic Impression */}
            <div className="w-[340px] shrink-0">
              <div className="bg-white rounded-lg border-l-4 border-l-primary-container border border-border shadow-[var(--shadow-elevated)] sticky top-6">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles size={18} className="text-primary-container" />
                      <h3 className="font-semibold text-on-surface">AI Diagnostic Impression</h3>
                    </div>
                  </div>

                  {primaryCondition && (
                    <>
                      <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                        Primary Hypothesis
                      </p>
                      <h4 className="text-base font-semibold text-on-surface mb-3">
                        {primaryCondition.condition}
                      </h4>

                    </>
                  )}

                  {organ.primary_system && (
                    <>
                      <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                        Possible Sources
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-2.5 py-1 text-xs font-medium border border-border rounded-lg text-on-surface">
                          {organ.primary_system} (Primary)
                        </span>
                        {organ.secondary_systems?.map((s, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 text-xs font-medium border border-border rounded-lg text-on-surface-variant"
                          >
                            {s} (Secondary)
                          </span>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Key Evidence */}
                  {comm.key_findings?.length > 0 && (
                    <>
                      <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                        Key Evidence
                      </p>
                      <div className="space-y-1.5">
                        {comm.key_findings.map((f, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <AlertCircle
                              size={12}
                              className={`mt-0.5 shrink-0 ${i < 3 ? 'text-error' : 'text-primary-container'}`}
                            />
                            <p className="text-xs text-on-surface leading-relaxed">{f}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* Risk Actions */}
                  <div className="mt-5 space-y-2">
                    {risk.urgency === 'urgent' && (
                      <button className="w-full py-2.5 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors flex items-center justify-center gap-2">
                        <Shield size={15} />
                        Confirm Sepsis Protocol
                      </button>
                    )}
                    <button className="w-full py-2.5 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low">
                      Review Alternatives
                    </button>
                  </div>

                  {/* Disclaimer */}
                  <p className="text-[10px] text-outline mt-4 leading-relaxed">
                    ⚠️ AI-generated decision support only. All findings require clinician verification.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PATIENT HISTORY */}
        {activeSection === 'history' && (
          <div>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-on-surface">Patient History</h2>
              <p className="text-sm text-on-surface-variant">Complete timeline of events, visits, and clinical data.</p>
            </div>
            {history.length === 0 ? (
              <div className="text-center py-12 text-sm text-on-surface-variant">No history available.</div>
            ) : (
              <div className="bg-white rounded-lg border border-border p-5">
                <div className="space-y-0">
                  {history.map((evt, i) => {
                    const typeConfig = {
                      admission: { icon: Activity, color: 'bg-red-100 text-red-700', border: 'border-red-300' },
                      lab: { icon: FileText, color: 'bg-blue-100 text-blue-700', border: 'border-blue-300' },
                      ai: { icon: Cpu, color: 'bg-purple-100 text-purple-700', border: 'border-purple-300' },
                      alert: { icon: Bell, color: 'bg-orange-100 text-orange-700', border: 'border-orange-300' },
                      symptom: { icon: Stethoscope, color: 'bg-amber-100 text-amber-700', border: 'border-amber-300' },
                      visit: { icon: CalendarDays, color: 'bg-green-100 text-green-700', border: 'border-green-300' },
                    };
                    const tc = typeConfig[evt.type] || typeConfig.visit;
                    const Icon = tc.icon;

                    return (
                      <div key={i} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${tc.color}`}>
                            <Icon size={14} />
                          </div>
                          {i < history.length - 1 && (
                            <div className="w-px flex-1 bg-border min-h-[20px]" />
                          )}
                        </div>
                        <div className="pb-5 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-on-surface">{evt.event}</h4>
                            <span className="text-xs text-on-surface-variant flex items-center gap-1">
                              <Clock size={11} />
                              {evt.date}
                            </span>
                          </div>
                          <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">{evt.detail}</p>
                          <span className={`inline-block mt-1.5 px-2 py-0.5 text-[10px] font-bold rounded border ${tc.color} ${tc.border}`}>
                            {evt.type.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MEDICATIONS TAB */}
        {activeSection === 'medications' && (
          <div>
            <div className="mb-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-on-surface">Suggested Medications</h2>
                  <p className="text-sm text-on-surface-variant">
                    AI-suggested medications sorted by lowest price per provider.
                  </p>
                </div>
              </div>
            </div>

            {medications.length === 0 ? (
              <div className="text-center py-12 text-sm text-on-surface-variant">
                No high-confidence medication suggestions for this patient.
              </div>
            ) : (
              <div className="space-y-4">
                {medications.map((med, i) => {
                  const sortedProviders = [...(med.providers || [])].sort(
                    (a, b) => a.price - b.price
                  );

                  return (
                    <div key={i} className="bg-white rounded-lg border border-border overflow-hidden">
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-primary-container/10">
                              <Pill size={18} className="text-primary-container" />
                            </div>
                            <div>
                              <h3 className="text-base font-semibold text-on-surface">{med.name}</h3>
                              <span className="text-xs text-on-surface-variant">{med.category}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-surface-container-low rounded-lg p-3 mb-4">
                          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Clinical Rationale</p>
                          <p className="text-sm text-on-surface leading-relaxed">{med.rationale}</p>
                        </div>

                        {/* Provider price comparison */}
                        <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                          Provider Pricing (sorted by price)
                        </p>
                        <div className="space-y-2">
                          {sortedProviders.map((prov, j) => (
                            <div
                              key={j}
                              className={`flex items-center justify-between rounded-lg p-3 ${
                                j === 0
                                  ? 'bg-stable-bg/50 border border-green-200'
                                  : 'bg-surface-container-low'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                {j === 0 && (
                                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-green-600 text-white rounded">
                                    BEST PRICE
                                  </span>
                                )}
                                <span className="text-sm font-medium text-on-surface">{prov.provider}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`text-base font-bold ${j === 0 ? 'text-success' : 'text-on-surface'}`}>
                                  ${prov.price.toFixed(2)}
                                </span>
                                {prov.link && prov.link !== '#' && (
                                  <a
                                    href={prov.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-primary-container border border-primary-container/30 rounded hover:bg-primary-container/5"
                                  >
                                    Order <ExternalLink size={11} />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-attention-bg rounded-lg p-3">
                  <p className="text-xs text-attention-text leading-relaxed">
                    ⚠️ Medication suggestions are AI-generated decision support only. All prescriptions must be written and verified by the treating clinician. Prices shown are estimates and may vary.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* INSURANCE CLAIM & APPEAL */}
        {activeSection === 'appeal' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-on-surface flex items-center gap-2">
                  <Scale size={20} className="text-primary-container" />
                  Insurance Claims & Appeals
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Review coverage, submit claims, and generate appeals with AI-backed clinical evidence.
                </p>
              </div>
            </div>

            {/* Step indicator */}
            <div className="flex items-center gap-2 text-xs">
              {[
                { key: 'coverage', label: 'Coverage Review' },
                { key: 'claim', label: 'Submit Claim' },
                { key: 'denied', label: 'Denial Analysis' },
                { key: 'appeal', label: 'Appeal' },
              ].map((step, i, arr) => (
                <div key={step.key} className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (step.key === 'coverage') setClaimStep('coverage');
                      else if (step.key === 'claim' && claimGenerated) setClaimStep('claim');
                      else if (step.key === 'denied' && claimGenerated) setClaimStep('denied');
                      else if (step.key === 'appeal' && appealGenerated) setClaimStep('appeal');
                    }}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
                      claimStep === step.key
                        ? 'bg-primary-container text-white'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {i + 1}. {step.label}
                  </button>
                  {i < arr.length - 1 && <ChevronRight size={14} className="text-outline" />}
                </div>
              ))}
            </div>

            {/* ===== STEP 1: COVERAGE REVIEW ===== */}
            {claimStep === 'coverage' && (
              <div className="space-y-4">
                {/* Cost Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg border border-green-200 p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle size={14} className="text-green-600" />
                      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Covered</span>
                    </div>
                    <p className="text-2xl font-bold text-green-700">${totalCovered.toFixed(2)}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{coveredItems.length} items covered by plan</p>
                  </div>
                  <div className="bg-white rounded-lg border border-red-200 p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle size={14} className="text-red-500" />
                      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Not Covered / Pending</span>
                    </div>
                    <p className="text-2xl font-bold text-red-600">${totalUncovered.toFixed(2)}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{uncoveredItems.length} items need review</p>
                  </div>
                  <div className="bg-white rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign size={14} className="text-primary-container" />
                      <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Total Estimated</span>
                    </div>
                    <p className="text-2xl font-bold text-on-surface">${(totalCovered + totalUncovered).toFixed(2)}</p>
                    <p className="text-xs text-on-surface-variant mt-1">{coverageItems.length} diagnostic items total</p>
                  </div>
                </div>

                {/* Covered Items Table */}
                {coveredItems.length > 0 && (
                  <div className="bg-white rounded-lg border border-border overflow-hidden">
                    <div className="px-5 py-3 border-b border-border bg-green-50">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-green-600" />
                        <span className="text-xs font-bold text-green-800 uppercase tracking-wider">Covered by Insurance</span>
                      </div>
                    </div>
                    <div className="divide-y divide-border">
                      {coveredItems.map((item, i) => (
                        <div key={i} className="flex items-center justify-between px-5 py-3">
                          <div>
                            <p className="text-sm font-medium text-on-surface">{item.item}</p>
                            <p className="text-xs text-on-surface-variant">{item.type} · {item.category}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-green-700">${item.cost?.toFixed(2) || 'N/A'}</span>
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-green-100 text-green-700 rounded">COVERED</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Uncovered Items Table */}
                {uncoveredItems.length > 0 && (
                  <div className="bg-white rounded-lg border border-border overflow-hidden">
                    <div className="px-5 py-3 border-b border-border bg-red-50">
                      <div className="flex items-center gap-2">
                        <AlertTriangle size={14} className="text-red-500" />
                        <span className="text-xs font-bold text-red-800 uppercase tracking-wider">Not Covered / Requires Authorization</span>
                      </div>
                    </div>
                    <div className="divide-y divide-border">
                      {uncoveredItems.map((item, i) => (
                        <div key={i} className="flex items-center justify-between px-5 py-3">
                          <div>
                            <p className="text-sm font-medium text-on-surface">{item.item}</p>
                            <p className="text-xs text-on-surface-variant">{item.type} · {item.category}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-red-600">${item.cost?.toFixed(2) || 'N/A'}</span>
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-red-100 text-red-700 rounded">NOT COVERED</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {coverageItems.length === 0 && (
                  <div className="text-center py-12 text-sm text-on-surface-variant">
                    No diagnostic items found. Run analysis first to generate coverage review.
                  </div>
                )}

                {/* Generate Claim Button */}
                <div className="flex justify-center pt-2">
                  <button
                    onClick={generateInsuranceClaim}
                    className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors shadow-md"
                  >
                    <FileCheck size={16} />
                    Generate Insurance Claim
                  </button>
                </div>
              </div>
            )}

            {/* ===== STEP 2: CLAIM GENERATED ===== */}
            {claimStep === 'claim' && claimGenerated && (
              <div className="space-y-4">
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-container-low">
                    <div className="flex items-center gap-2">
                      <FileCheck size={14} className="text-primary-container" />
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                        Insurance Claim Generated
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(claimText);
                          setClaimCopied(true);
                          setTimeout(() => setClaimCopied(false), 2000);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-on-surface-variant border border-border rounded-lg hover:bg-white transition-colors"
                      >
                        <Copy size={12} />
                        {claimCopied ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={() => {
                          const blob = new Blob([claimText], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `claim-${patient.name.replace(/\s+/g, '-').toLowerCase()}.txt`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-primary-container rounded-lg hover:bg-primary transition-colors"
                      >
                        <Download size={12} />
                        Download
                      </button>
                    </div>
                  </div>
                  <div className="p-5">
                    <textarea
                      value={claimText}
                      onChange={(e) => setClaimText(e.target.value)}
                      rows={22}
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm leading-relaxed text-on-surface font-mono outline-none focus:border-primary-container resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-center gap-4 pt-2">
                  <button
                    onClick={() => setClaimStep('coverage')}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low"
                  >
                    <ArrowLeft size={15} />
                    Back to Coverage
                  </button>
                  <button
                    onClick={simulateDenial}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
                  >
                    <AlertTriangle size={15} />
                    Claim Denied? Analyze & Appeal
                  </button>
                </div>
              </div>
            )}

            {/* ===== STEP 3: DENIAL ANALYSIS ===== */}
            {claimStep === 'denied' && (
              <div className="space-y-4">
                {/* Denial banner */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-red-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-red-900">Claim Denied — AI Denial Analysis</p>
                      <p className="text-xs text-red-700 mt-1 leading-relaxed">
                        Denied claims cost time and money for everyone. Our AI agent analyzes the denial,
                        cross-references clinical evidence, and builds a stronger appeal.
                      </p>
                    </div>
                  </div>
                </div>

                {/* AI Denial Analysis */}
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <div className="px-5 py-3 border-b border-border bg-purple-50">
                    <div className="flex items-center gap-2">
                      <Sparkles size={14} className="text-purple-600" />
                      <span className="text-xs font-bold text-purple-800 uppercase tracking-wider">
                        AI Denial Analysis
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">Analysis Summary</p>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 bg-surface-container-low rounded-lg p-3">
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 rounded shrink-0 mt-0.5">DENIAL 1</span>
                          <div>
                            <p className="text-sm font-medium text-on-surface">Insufficient documentation of medical necessity</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Appeal strategy: Include {labs.filter((l) => l.flag === 'abnormal' || l.flag === 'critical').length} abnormal lab results
                              and {(diff.conditions || []).flatMap((c) => c.citations || []).filter(Boolean).length} peer-reviewed citations.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 bg-surface-container-low rounded-lg p-3">
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 rounded shrink-0 mt-0.5">DENIAL 2</span>
                          <div>
                            <p className="text-sm font-medium text-on-surface">Services not covered under current plan</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Appeal strategy: {uncoveredItems.length} items totaling ${totalUncovered.toFixed(2)} require policy exception
                              based on {(risk.urgency || 'elevated').toUpperCase()} clinical urgency.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 bg-surface-container-low rounded-lg p-3">
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-red-100 text-red-700 rounded shrink-0 mt-0.5">DENIAL 3</span>
                          <div>
                            <p className="text-sm font-medium text-on-surface">Prior authorization not obtained</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Appeal strategy: Document {(risk.urgency || '') === 'urgent' ? 'emergent circumstances requiring immediate intervention' : 'clinical timeline demonstrating urgency of request'}.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={generateAppealLetter}
                    className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors shadow-md"
                  >
                    <Scale size={16} />
                    Generate Appeal Letter
                  </button>
                </div>
              </div>
            )}

            {/* ===== STEP 4: APPEAL GENERATED ===== */}
            {claimStep === 'appeal' && appealGenerated && (
              <div className="space-y-4">
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface-container-low">
                    <div className="flex items-center gap-2">
                      <CheckCircle size={14} className="text-green-600" />
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                        Appeal Letter Generated
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(appealText);
                          setAppealCopied(true);
                          setTimeout(() => setAppealCopied(false), 2000);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-on-surface-variant border border-border rounded-lg hover:bg-white transition-colors"
                      >
                        <Copy size={12} />
                        {appealCopied ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={() => {
                          const blob = new Blob([appealText], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `appeal-${patient.name.replace(/\s+/g, '-').toLowerCase()}.txt`;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-primary-container rounded-lg hover:bg-primary transition-colors"
                      >
                        <Download size={12} />
                        Download
                      </button>
                    </div>
                  </div>

                  <div className="p-5">
                    <textarea
                      value={appealText}
                      onChange={(e) => setAppealText(e.target.value)}
                      rows={28}
                      className="w-full border border-border rounded-lg px-4 py-3 text-sm leading-relaxed text-on-surface font-mono outline-none focus:border-primary-container resize-none"
                    />
                  </div>

                  <div className="px-5 pb-5">
                    <div className="bg-attention-bg rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle size={14} className="text-attention-text mt-0.5 shrink-0" />
                        <p className="text-xs text-attention-text leading-relaxed">
                          This appeal letter is AI-generated decision support. The treating physician must review,
                          edit, and sign before submission to the insurance payer. All clinical claims should be
                          verified against the patient's medical record.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===== APPEAL HISTORY ===== */}
            {appealHistory.length > 0 && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <div className="px-5 py-3 border-b border-border bg-surface-container-low">
                  <div className="flex items-center gap-2">
                    <History size={14} className="text-on-surface-variant" />
                    <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Appeal History</span>
                  </div>
                </div>
                <div className="divide-y divide-border">
                  {appealHistory.map((entry, i) => (
                    <div key={i} className="flex items-center justify-between px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                          <Scale size={14} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-on-surface">{entry.id}</p>
                          <p className="text-xs text-on-surface-variant">{entry.condition} · {entry.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-on-surface-variant">Disputed</p>
                          <p className="text-sm font-bold text-red-600">${entry.disputedAmount.toFixed(2)}</p>
                        </div>
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-100 text-amber-700 rounded">
                          {entry.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MULTI-AGENT PANEL */}
        {activeSection === 'agents' && (
          <div>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-on-surface">Multi-Agent Reasoning Panel</h2>
              <p className="text-sm text-on-surface-variant">
                Real-time analysis of underlying AI logic and agent consensus. Click any agent for full details.
              </p>
            </div>

            {/* Flow Chart */}
            <div className="mb-6">
              <AgentFlowChart traces={traces} />
            </div>

            {/* Agent Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {traces.map((trace, i) => (
                <AgentCard key={i} trace={trace} agentData={AGENT_DATA_MAP[trace.agent_name]} />
              ))}
            </div>
            {traces.length === 0 && (
              <div className="text-center py-12 text-sm text-on-surface-variant">
                No agent trace data available for this patient.
              </div>
            )}
          </div>
        )}

        {/* COMMUNICATION PANEL */}
        {activeSection === 'communication' && (
          <div className="flex gap-6">
            <div className="flex-1">
              <div className="bg-white rounded-lg border border-border">
                {/* Tabs */}
                <div className="flex border-b border-border">
                  <button
                    onClick={() => setActiveCommTab('resident')}
                    className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeCommTab === 'resident'
                        ? 'border-primary-container text-primary-container'
                        : 'border-transparent text-on-surface-variant'
                    }`}
                  >
                    <Sparkles size={14} /> Resident Message
                  </button>
                  <button
                    onClick={() => setActiveCommTab('attending')}
                    className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeCommTab === 'attending'
                        ? 'border-primary-container text-primary-container'
                        : 'border-transparent text-on-surface-variant'
                    }`}
                  >
                    <Sparkles size={14} /> Attending Summary
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={14} className="text-primary-container" />
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                        Drafted by AI Assistant
                      </span>
                    </div>
                  </div>

                  <textarea
                    value={activeCommTab === 'resident' ? residentMsg : attendingMsg}
                    onChange={(e) =>
                      activeCommTab === 'resident'
                        ? setResidentMsg(e.target.value)
                        : setAttendingMsg(e.target.value)
                    }
                    rows={12}
                    className="w-full border border-border rounded-lg px-4 py-3 text-sm leading-relaxed text-on-surface outline-none focus:border-primary-container resize-none"
                  />
                </div>

                <div className="flex items-center justify-center gap-4 p-5 border-t border-border">
                  <button className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low">
                    <ArrowUpRight size={15} />
                    Escalate to Attending
                  </button>
                  <button className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors">
                    <Send size={15} />
                    Approve & Send to Resident
                  </button>
                </div>
              </div>
            </div>

            {/* Audit Trail */}
            <div className="w-[300px] shrink-0">
              <AuditTrail />
            </div>
          </div>
        )}

        {/* NEXT STEPS PANEL */}
        {activeSection === 'nextsteps' && (
          <div className="space-y-6">
            {/* Clinical Guidance */}
            <div className="bg-white rounded-lg border border-border p-5">
              <h3 className="text-base font-semibold text-on-surface mb-1">Clinical Guidance</h3>
              <p className="text-xs text-outline mb-4">Non-prescriptive decision support — requires clinician confirmation</p>

              {guidance.general_categories?.length > 0 && (
                <div className="mb-4">
                  <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                    General Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {guidance.general_categories.map((cat, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 text-xs font-medium bg-surface-container-low border border-border rounded-lg text-on-surface"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {guidance.next_steps?.length > 0 && (
                <div className="mb-4">
                  <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                    Recommended Next Steps
                  </p>
                  <div className="space-y-3">
                    {guidance.next_steps.map((step, i) => (
                      <div key={i} className="bg-surface-container-low rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-primary-container/10 text-primary-container rounded">
                            {step.category}
                          </span>
                        </div>
                        <p className="text-sm text-on-surface">{step.description}</p>
                        {step.rationale && (
                          <p className="text-xs text-on-surface-variant mt-1">
                            <strong>Why:</strong> {step.rationale}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {guidance.monitoring?.length > 0 && (
                <div className="mb-4">
                  <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                    Monitoring
                  </p>
                  <ul className="space-y-1">
                    {guidance.monitoring.map((m, i) => (
                      <li key={i} className="text-sm text-on-surface-variant flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-container mt-2 shrink-0" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {guidance.disclaimers?.length > 0 && (
                <div className="bg-attention-bg rounded-lg p-3 mt-4">
                  {guidance.disclaimers.map((d, i) => (
                    <p key={i} className="text-xs text-attention-text leading-relaxed">
                      ⚠️ {d}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Providers & Labs side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Providers */}
              <div className="bg-white rounded-lg border border-border p-5">
                <h3 className="text-base font-semibold text-on-surface mb-4">Recommended Providers</h3>
                <div className="space-y-3">
                  {(providers.providers || []).map((p, i) => (
                    <div key={i} className="flex items-start justify-between bg-surface-container-low rounded-lg p-3">
                      <div>
                        <p className="text-sm font-medium text-on-surface">{p.name}</p>
                        <p className="text-xs text-on-surface-variant">{p.specialty}</p>
                        <p className="text-xs text-outline mt-0.5">{p.address}</p>
                        {p.phone && <p className="text-xs text-outline">{p.phone}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        {p.distance && (
                          <span className="text-[10px] text-on-surface-variant">{p.distance}</span>
                        )}
                        {p.link && p.link !== '#' && (
                          <a
                            href={p.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded hover:bg-surface-container text-primary-container"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!providers.providers || providers.providers.length === 0) && (
                    <p className="text-sm text-on-surface-variant text-center py-4">No providers found</p>
                  )}
                </div>
              </div>

              {/* Lab Facilities */}
              <div className="bg-white rounded-lg border border-border p-5">
                <h3 className="text-base font-semibold text-on-surface mb-4">Lab Facilities</h3>

                {labDisc.recommended_tests?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                      Recommended Tests
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {labDisc.recommended_tests.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 text-xs bg-surface-container-low border border-border rounded text-on-surface">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {(labDisc.facilities || []).map((f, i) => (
                    <div key={i} className="flex items-start justify-between bg-surface-container-low rounded-lg p-3">
                      <div>
                        <p className="text-sm font-medium text-on-surface">{f.name}</p>
                        <p className="text-xs text-on-surface-variant">{f.address}</p>
                        {f.turnaround && (
                          <p className="text-xs text-outline mt-0.5">Turnaround: {f.turnaround}</p>
                        )}
                        {f.phone && <p className="text-xs text-outline">{f.phone}</p>}
                      </div>
                      <div>
                        {f.booking_link && f.booking_link !== '#' && (
                          <a
                            href={f.booking_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-primary-container hover:underline"
                          >
                            Book <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!labDisc.facilities || labDisc.facilities.length === 0) && (
                    <p className="text-sm text-on-surface-variant text-center py-4">No facilities found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
