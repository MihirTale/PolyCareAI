import {
  FileText,
  Target,
  GitBranch,
  AlertTriangle,
  Compass,
  MapPin,
  FlaskConical,
  MessageSquare,
  ArrowDown,
  ArrowRight,
  GitFork,
} from 'lucide-react';

const FLOW_NODES = [
  { id: 'lab_parser', name: 'Lab Parser', icon: FileText, color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { id: 'organ', name: 'Organ Localization', icon: Target, color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { id: 'differential', name: 'Differential', icon: GitBranch, color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  { id: 'risk', name: 'Risk Assessment', icon: AlertTriangle, color: 'bg-red-50 border-red-200 text-red-700' },
  { id: 'guidance', name: 'Clinical Guidance', icon: Compass, color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
  { id: 'provider', name: 'Provider Discovery', icon: MapPin, color: 'bg-amber-50 border-amber-200 text-amber-700' },
  { id: 'labs', name: 'Lab Discovery', icon: FlaskConical, color: 'bg-teal-50 border-teal-200 text-teal-700' },
  { id: 'comm', name: 'Communication', icon: MessageSquare, color: 'bg-sky-50 border-sky-200 text-sky-700' },
];

const AGENT_NAME_MAP = {
  lab_parser: 'Lab Parser Agent',
  organ: 'Organ Localization Agent',
  differential: 'Differential Agent',
  risk: 'Risk Agent',
  guidance: 'Clinical Guidance Agent',
  provider: 'Provider Discovery Agent',
  labs: 'Lab Discovery Agent',
  comm: 'Communication Agent',
};


export default function AgentFlowChart({ traces = [] }) {
  return (
    <div className="bg-white rounded-lg border border-border p-6">
      <div className="flex items-center gap-2 mb-5">
        <GitFork size={16} className="text-primary-container" />
        <h3 className="text-sm font-semibold text-on-surface">Agent Pipeline Flow</h3>
        <span className="text-[10px] text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded ml-auto">
          Sequential + Parallel branches
        </span>
      </div>

      <div className="flex flex-col items-center">
        {/* Stage 1: Lab Parser (entry) */}
        <FlowNode node={FLOW_NODES[0]} />
        <FlowArrow />

        {/* Stage 2: Organ Localization */}
        <FlowNode node={FLOW_NODES[1]} />
        <FlowArrow />

        {/* Stage 3: Differential */}
        <FlowNode node={FLOW_NODES[2]} />
        <FlowArrow />

        {/* Stage 4: Risk */}
        <FlowNode node={FLOW_NODES[3]} />
        <FlowArrow />

        {/* Stage 5: Clinical Guidance (center) */}
        <FlowNode node={FLOW_NODES[4]} wide />

        {/* Branch point */}
        <div className="flex items-center gap-1 my-2">
          <div className="w-16 h-px bg-border" />
          <div className="w-6 h-6 rounded-full bg-surface-container-low border border-border flex items-center justify-center">
            <GitFork size={12} className="text-on-surface-variant" />
          </div>
          <div className="w-16 h-px bg-border" />
        </div>

        {/* Stage 6: Parallel branch — Provider + Lab Discovery */}
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center">
            <FlowArrow short />
            <FlowNode node={FLOW_NODES[5]} />
          </div>
          <div className="flex flex-col items-center">
            <FlowArrow short />
            <FlowNode node={FLOW_NODES[6]} />
          </div>
        </div>

        {/* Merge */}
        <div className="flex items-center gap-1 my-2">
          <div className="w-16 h-px bg-border" />
          <div className="w-2 h-2 rounded-full bg-primary-container" />
          <div className="w-16 h-px bg-border" />
        </div>

        <FlowArrow short />

        {/* Stage 7: Communication (output) */}
        <FlowNode node={FLOW_NODES[7]} wide />
      </div>
    </div>
  );
}

function FlowNode({ node, wide }) {
  const Icon = node.icon;

  return (
    <div
      className={`flex items-center gap-3 border rounded-lg px-4 py-2.5 ${node.color} ${
        wide ? 'min-w-[260px]' : 'min-w-[220px]'
      }`}
    >
      <Icon size={16} />
      <div className="flex-1">
        <p className="text-xs font-semibold">{node.name}</p>
      </div>
    </div>
  );
}

function FlowArrow({ short }) {
  return (
    <div className={`flex flex-col items-center ${short ? 'my-1' : 'my-1.5'}`}>
      <div className={`w-px bg-border ${short ? 'h-3' : 'h-4'}`} />
      <ArrowDown size={12} className="text-outline -mt-0.5" />
    </div>
  );
}
