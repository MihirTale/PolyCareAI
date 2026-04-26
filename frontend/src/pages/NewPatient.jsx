import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Keyboard } from 'lucide-react';
import { analyzeCase, createPatient } from '../services/api';

const TABS = [
  { id: 'manual', label: 'Manual Input', icon: Keyboard },
  { id: 'paste', label: 'Paste Report', icon: FileText },
  { id: 'upload', label: 'Upload File', icon: Upload },
];

export default function NewPatient() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('manual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    patientName: '',
    patientAge: '',
    patientRoom: '',
    symptoms: '',
    rawText: '',
    wbc: '', rbc: '', hemoglobin: '', platelets: '',
    creatinine: '', bun: '', glucose: '', lactate: '',
    crp: '', nitrites: '', leukocyteEsterase: '',
    sodium: '', potassium: '', alt: '', ast: '',
  });

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      let labs = {};
      if (tab === 'manual') {
        const exclude = ['patientName', 'patientAge', 'patientRoom', 'symptoms', 'rawText'];
        Object.entries(form).forEach(([k, v]) => {
          if (v && !exclude.includes(k)) labs[k] = v;
        });
      }

      const { id } = await createPatient({
        patient_name: form.patientName || 'New Patient',
        patient_age: form.patientAge,
        patient_room: form.patientRoom,
        symptoms: form.symptoms,
        raw_text: tab === 'paste' || tab === 'upload' ? form.rawText : '',
        labs: tab === 'manual' ? labs : null,
      });

      try {
        const result = await analyzeCase({
          patient_id: id,
          symptoms: form.symptoms,
          raw_text: tab === 'paste' || tab === 'upload' ? form.rawText : '',
          labs: tab === 'manual' ? labs : null,
        });
        navigate(`/patient/${id}`, { state: { analysisOverride: result } });
      } catch (analyzeErr) {
        const detail = analyzeErr.response?.data?.detail || '';
        if (detail.includes('GEMINI_API_KEY')) {
          setError('Analysis failed: GEMINI_API_KEY not configured in backend/.env');
        } else {
          // Still navigate — patient exists, analysis can be retried
          navigate(`/patient/${id}`);
        }
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface mb-4"
      >
        <ArrowLeft size={16} /> Back to Census
      </button>

      <h1 className="text-2xl font-bold text-on-surface mb-1">New Patient Case</h1>
      <p className="text-sm text-on-surface-variant mb-6">
        Enter patient information and lab data for multi-agent analysis.
      </p>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? 'border-primary-container text-primary-container'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {/* Patient info */}
        <div className="bg-white rounded-lg border border-border p-5">
          <h3 className="text-sm font-semibold text-on-surface mb-3">Patient Information</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Name</label>
              <input
                value={form.patientName} onChange={handleChange('patientName')}
                placeholder="John Doe"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Age</label>
              <input
                value={form.patientAge} onChange={handleChange('patientAge')}
                placeholder="65"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Room</label>
              <input
                value={form.patientRoom} onChange={handleChange('patientRoom')}
                placeholder="B-402"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container"
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Presenting Symptoms</label>
            <textarea
              value={form.symptoms} onChange={handleChange('symptoms')}
              placeholder="Acute onset fever, confusion, increased WBC count..."
              rows={2}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container resize-none"
            />
          </div>
        </div>

        {/* Tab-specific content */}
        {tab === 'manual' && (
          <div className="bg-white rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-on-surface mb-3">Lab Values</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                ['wbc', 'WBC (x10^9/L)'], ['rbc', 'RBC (x10^12/L)'], ['hemoglobin', 'Hemoglobin (g/dL)'],
                ['platelets', 'Platelets (x10^9/L)'], ['creatinine', 'Creatinine (mg/dL)'], ['bun', 'BUN (mg/dL)'],
                ['glucose', 'Glucose (mg/dL)'], ['lactate', 'Lactate (mmol/L)'], ['crp', 'CRP (mg/L)'],
                ['nitrites', 'Nitrites (+/-)'], ['leukocyteEsterase', 'Leukocyte Esterase'], ['sodium', 'Sodium (mEq/L)'],
                ['potassium', 'Potassium (mEq/L)'], ['alt', 'ALT (U/L)'], ['ast', 'AST (U/L)'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs text-on-surface-variant mb-1">{label}</label>
                  <input
                    value={form[key]} onChange={handleChange(key)}
                    className="w-full border border-border rounded px-2.5 py-1.5 text-sm outline-none focus:border-primary-container"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'paste' && (
          <div className="bg-white rounded-lg border border-border p-5">
            <h3 className="text-sm font-semibold text-on-surface mb-3">Raw Lab Report</h3>
            <textarea
              value={form.rawText} onChange={handleChange('rawText')}
              placeholder="CBC: WBC 18.5 x10^9/L, RBC 4.2 x10^12/L, Hemoglobin 13.1 g/dL..."
              rows={10}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-primary-container resize-none"
            />
          </div>
        )}

        {tab === 'upload' && (
          <div className="bg-white rounded-lg border border-border p-5">
            <div className="border-2 border-dashed border-border rounded-lg p-10 text-center">
              <Upload size={36} className="mx-auto mb-3 text-outline" />
              <p className="text-sm text-on-surface-variant mb-3">
                Upload a lab report file (.txt, .csv, .json)
              </p>
              <input
                type="file"
                accept=".txt,.csv,.json"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => setForm((f) => ({ ...f, rawText: ev.target.result }));
                    reader.readAsText(file);
                  }
                }}
                className="text-sm"
              />
              {form.rawText && tab === 'upload' && (
                <div className="mt-4 text-left">
                  <p className="text-xs font-semibold text-on-surface-variant mb-1">Preview:</p>
                  <pre className="bg-surface-container-low rounded p-3 text-xs text-on-surface-variant max-h-40 overflow-auto">
                    {form.rawText.slice(0, 500)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-error-container text-urgent-text rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2.5 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Running 8-Agent Analysis...
              </span>
            ) : (
              'Run Multi-Agent Analysis'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
