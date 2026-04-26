import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Triangle, CheckCircle, Sparkles } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import NewPatientModal from '../components/NewPatientModal';
import { getPatients } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [showNewModal, setShowNewModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getPatients();
        setPatients(data);
      } catch {
        setPatients([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const urgentCount = patients.filter((p) => p.status === 'urgent').length;
  const attentionCount = patients.filter((p) => p.status === 'attention').length;
  const stableCount = patients.filter((p) => p.status === 'stable').length;

  const urgentPatient = patients.find((p) => p.status === 'urgent');

  return (
    <div className="p-6">
      {/* Filter tags */}
      <div className="flex gap-2 mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-urgent-bg text-urgent-text border border-red-200">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Urgent
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-attention-bg text-attention-text border border-amber-200">
          Infection suspected
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-surface-container-low text-on-surface-variant border border-border">
          Pending review
        </span>
      </div>

      <div className="flex gap-6">
        {/* Patient List */}
        <div className="w-[380px] shrink-0 space-y-1">
          {loading ? (
            <div className="text-sm text-on-surface-variant py-8 text-center">Loading patients...</div>
          ) : patients.length === 0 ? (
            <div className="text-sm text-on-surface-variant py-8 text-center">
              No patients yet.{' '}
              <button onClick={() => setShowNewModal(true)} className="text-primary-container underline">
                Add one
              </button>
            </div>
          ) : (
            patients.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/patient/${p.id}`)}
                className="w-full text-left bg-white rounded-lg border border-border p-4 hover:shadow-[var(--shadow-elevated)] transition-shadow cursor-pointer flex items-start justify-between group"
              >
                <div className="flex gap-3">
                  <div
                    className={`w-1 rounded-full self-stretch shrink-0 ${
                      p.status === 'urgent'
                        ? 'bg-red-500'
                        : p.status === 'attention'
                          ? 'bg-amber-500'
                          : 'bg-green-400'
                    }`}
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-on-surface group-hover:text-primary-container">
                      {p.name}
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {p.age}{p.gender} · Room {p.room}
                    </p>
                    <StatusBadge status={p.status} className="mt-1.5" />
                  </div>
                </div>
                <span className="text-xs text-on-surface-variant">{p.timestamp}</span>
              </button>
            ))
          )}
        </div>

        {/* Right panel */}
        <div className="flex-1 space-y-6">
          {/* Census Overview */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xl font-semibold text-on-surface">Census Overview</h2>
              <span className="text-xs text-on-surface-variant">
                Last AI Scan <strong>Just now</strong>
              </span>
            </div>
            <p className="text-sm text-on-surface-variant mb-4">
              Currently monitoring {patients.length} patients across 3 wards.
            </p>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={16} className="text-error" />
                  <span className="text-sm font-semibold text-error">Urgent Review</span>
                </div>
                <p className="text-3xl font-bold text-on-surface">{urgentCount}</p>
                <p className="text-xs text-on-surface-variant mt-1">↑ 2 since last shift</p>
              </div>
              <div className="bg-white rounded-lg border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Triangle size={16} className="text-warning" />
                  <span className="text-sm font-semibold text-warning">Abnormal Labs</span>
                </div>
                <p className="text-3xl font-bold text-on-surface">{attentionCount + urgentCount}</p>
                <p className="text-xs text-on-surface-variant mt-1">Pending physician review</p>
              </div>
              <div className="bg-white rounded-lg border border-border p-5">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-success" />
                  <span className="text-sm font-semibold text-on-surface">Stable</span>
                </div>
                <p className="text-3xl font-bold text-on-surface">{stableCount}</p>
                <p className="text-xs text-on-surface-variant mt-1">Routine monitoring</p>
              </div>
            </div>
          </div>

          {/* AI Insights */}
          {urgentPatient && (
            <div>
              <h2 className="text-base font-semibold text-on-surface mb-3">Latest AI Insights</h2>
              <div className="bg-white rounded-lg border-l-4 border-l-primary-container border border-border p-5 shadow-[var(--shadow-elevated)]">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles size={18} className="text-primary-container" />
                    <h3 className="font-semibold text-on-surface">Sepsis Risk Elevated</h3>
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Patient {urgentPatient.name} ({urgentPatient.room}) shows a trend of increasing lactate levels
                  combined with mild hypotension over the last 4 hours.
                </p>
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => navigate(`/patient/${urgentPatient.id}`)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors"
                  >
                    Review Chart
                  </button>
                  <button className="px-4 py-2 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showNewModal && <NewPatientModal onClose={() => setShowNewModal(false)} />}
    </div>
  );
}
