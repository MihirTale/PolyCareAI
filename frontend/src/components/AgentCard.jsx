import { useState } from 'react';
import {
  FileText,
  Target,
  GitBranch,
  AlertTriangle,
  Compass,
  MapPin,
  FlaskConical,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  BookOpen,
} from 'lucide-react';

const AGENT_ICONS = {
  'Lab Parser Agent': FileText,
  'Organ Localization Agent': Target,
  'Differential Agent': GitBranch,
  'Risk Agent': AlertTriangle,
  'Clinical Guidance Agent': Compass,
  'Provider Discovery Agent': MapPin,
  'Lab Discovery Agent': FlaskConical,
  'Communication Agent': MessageSquare,
};

const AGENT_DESCRIPTIONS = {
  'Lab Parser Agent': 'Extracts and normalizes raw lab values into structured data. Identifies each test name, value, unit, reference range, and flags abnormalities.',
  'Organ Localization Agent': 'Maps abnormal lab values and symptoms to the most likely affected organ systems, identifying primary and secondary sources.',
  'Differential Agent': 'Generates a ranked list of possible conditions with supporting evidence and uncertainty notes for each hypothesis.',
  'Risk Agent': 'Assesses clinical urgency using lab trends, vital signs, and differential findings. Outputs urgency level with key risk factors.',
  'Clinical Guidance Agent': 'Produces non-prescriptive next steps, monitoring recommendations, and general treatment categories with disclaimers.',
  'Provider Discovery Agent': 'Identifies relevant specialist providers based on the suspected condition and patient location.',
  'Lab Discovery Agent': 'Recommends follow-up tests and locates lab facilities with booking links and turnaround times.',
  'Communication Agent': 'Synthesizes all agent outputs into role-appropriate clinical messages for residents and attendings.',
};


export default function AgentCard({ trace, agentData }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = AGENT_ICONS[trace.agent_name] || FileText;
  const description = AGENT_DESCRIPTIONS[trace.agent_name] || '';

  return (
    <div
      className={`bg-white rounded-lg border transition-all cursor-pointer ${
        expanded
          ? 'border-primary-container/40 shadow-[var(--shadow-elevated)] ring-1 ring-primary-container/10'
          : 'border-border shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)]'
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded ${expanded ? 'bg-primary-container/10' : 'bg-surface-container-low'}`}>
            <Icon size={16} className="text-primary-container" />
          </div>
          <h3 className="text-sm font-semibold text-on-surface">{trace.agent_name}</h3>
        </div>
        <div className="flex items-center gap-2">
          {expanded ? (
            <ChevronUp size={14} className="text-on-surface-variant" />
          ) : (
            <ChevronDown size={14} className="text-on-surface-variant" />
          )}
        </div>
      </div>

      {/* Collapsed view */}
      {!expanded && (
        <div className="px-4 pb-4 space-y-2">
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Input</p>
            <div className="bg-surface-container-low rounded px-3 py-1.5 text-xs text-on-surface-variant">
              {trace.input_summary}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Output</p>
            <div className="bg-surface-container-low rounded px-3 py-1.5 text-xs text-on-surface">
              {trace.output_summary}
            </div>
          </div>
          {trace.reasoning && (
            <div>
              <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Reasoning</p>
              <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3">
                {trace.reasoning}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Expanded view */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {/* Agent Description */}
          <div className="bg-primary-container/5 border border-primary-container/10 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Zap size={12} className="text-primary-container" />
              <p className="text-[11px] font-bold text-primary-container uppercase tracking-wider">Agent Role</p>
            </div>
            <p className="text-xs text-on-surface leading-relaxed">{description}</p>
          </div>

          {/* Input Detail */}
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Input Data</p>
            <div className="bg-surface-container-low rounded px-3 py-2 text-xs text-on-surface-variant">
              {trace.input_summary}
            </div>
          </div>

          {/* Output Detail */}
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Output Result</p>
            <div className="bg-surface-container-low rounded px-3 py-2 text-xs text-on-surface font-medium">
              {trace.output_summary}
            </div>
          </div>

          {/* Full Reasoning */}
          <div>
            <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">Full Reasoning</p>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {trace.reasoning}
            </p>
          </div>

          {/* Detailed agent output */}
          {agentData && (
            <AgentDetailedOutput agentName={trace.agent_name} data={agentData} />
          )}

          {/* Citations */}
          {agentData?.citations?.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <BookOpen size={12} className="text-blue-600" />
                <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Research Citations</p>
              </div>
              <div className="space-y-1.5">
                {agentData.citations.map((c, i) => (
                  <div key={i} className="bg-blue-50/60 border border-blue-100 rounded px-3 py-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-blue-900">{c.source}</span>
                      <span className="text-[10px] font-mono text-blue-600 bg-blue-100 rounded px-1.5 py-0.5 shrink-0">{c.year}</span>
                    </div>
                    <p className="text-[10px] text-blue-700 mt-0.5">{c.relevance}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-4 pt-2 border-t border-border">
            <div className="flex items-center gap-1 text-[10px] text-outline">
              <Clock size={10} />
              <span>MedGemma → Gemini Flash pipeline</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AgentDetailedOutput({ agentName, data }) {
  if (!data) return null;

  switch (agentName) {
    case 'Differential Agent':
      return data.conditions?.length > 0 ? (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Differential Conditions</p>
          <div className="space-y-2">
            {data.conditions.map((c, i) => (
              <div key={i} className="bg-surface-container-low rounded-lg p-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-on-surface">{c.condition}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    c.likelihood === 'High' ? 'bg-urgent-bg text-urgent-text' : c.likelihood === 'Moderate' ? 'bg-attention-bg text-attention-text' : 'bg-surface-container text-on-surface-variant'
                  }`}>{c.likelihood}</span>
                </div>
                {c.supporting_evidence && (
                  <ul className="space-y-0.5 mt-1">
                    {c.supporting_evidence.map((e, j) => (
                      <li key={j} className="text-[10px] text-on-surface-variant flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-primary-container mt-1.5 shrink-0" />
                        {e}
                      </li>
                    ))}
                  </ul>
                )}
                {c.uncertainty && (
                  <p className="text-[10px] text-outline mt-1 italic">Uncertainty: {c.uncertainty}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null;

    case 'Risk Agent':
      return data.key_factors?.length > 0 ? (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Key Risk Factors</p>
          <div className="space-y-1">
            {data.key_factors.map((f, i) => (
              <div key={i} className="flex items-start gap-2 bg-surface-container-low rounded px-3 py-1.5">
                <AlertTriangle size={10} className="text-error mt-0.5 shrink-0" />
                <span className="text-[11px] text-on-surface">{f}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null;

    case 'Organ Localization Agent':
      return (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">System Mapping</p>
          <div className="flex flex-wrap gap-2">
            {data.primary_system && (
              <span className="px-2.5 py-1 text-xs font-semibold bg-primary-container/10 text-primary-container border border-primary-container/20 rounded-lg">
                {data.primary_system} (Primary)
              </span>
            )}
            {data.secondary_systems?.map((s, i) => (
              <span key={i} className="px-2.5 py-1 text-xs font-medium bg-surface-container-low border border-border rounded-lg text-on-surface-variant">
                {s}
              </span>
            ))}
          </div>
        </div>
      );

    case 'Lab Parser Agent':
      return data.labs?.length > 0 ? (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
            Extracted Values ({data.labs.length} total, {data.labs.filter(l => l.is_abnormal).length} abnormal)
          </p>
          <div className="grid grid-cols-2 gap-1">
            {data.labs.filter(l => l.is_abnormal).map((l, i) => (
              <div key={i} className="flex items-center gap-1.5 bg-red-50 rounded px-2 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span className="text-[10px] text-on-surface font-medium">{l.name}: {l.value} {l.unit}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null;

    case 'Clinical Guidance Agent':
      return data.next_steps?.length > 0 ? (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Recommended Steps</p>
          <div className="space-y-1.5">
            {data.next_steps.map((s, i) => (
              <div key={i} className="bg-surface-container-low rounded px-3 py-2">
                <span className="text-[10px] font-bold text-primary-container">{s.category}</span>
                <p className="text-[11px] text-on-surface mt-0.5">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null;

    case 'Communication Agent':
      return data.key_findings?.length > 0 ? (
        <div>
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Key Findings Communicated</p>
          <ul className="space-y-1">
            {data.key_findings.map((f, i) => (
              <li key={i} className="text-[10px] text-on-surface flex items-start gap-1.5">
                <span className="w-1 h-1 rounded-full bg-primary-container mt-1.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      ) : null;

    default:
      return null;
  }
}
