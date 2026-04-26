import { NavLink, useNavigate } from 'react-router-dom';
import PolyCareLogoSvg from './PolyCareLogoSvg';
import {
  AlertTriangle,
  Bug,
  ClipboardList,
  Stethoscope,
  History,
  Settings,
  HelpCircle,
  Plus,
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: AlertTriangle, label: 'Urgent', to: '/', filter: 'urgent' },
  { icon: Bug, label: 'Infection suspected', to: '/', filter: 'infection' },
  { icon: ClipboardList, label: 'Pending review', to: '/', filter: 'pending' },
  { icon: Stethoscope, label: 'My Rounds', to: '/', filter: 'rounds' },
  { icon: History, label: 'History', to: '/', filter: 'history' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-52 min-h-screen bg-white border-r border-border flex flex-col shrink-0">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <PolyCareLogoSvg size={28} />
          <div>
            <h1 className="text-sm font-bold text-primary-container tracking-tight leading-tight">
              PolyCare.ai
            </h1>
            <p className="text-[10px] text-on-surface-variant">Active AI Monitoring</p>
          </div>
        </div>
      </div>

      <div className="p-3">
        <button
          onClick={() => navigate('/new')}
          className="w-full flex items-center justify-center gap-2 bg-primary-container text-white text-sm font-semibold py-2.5 px-4 rounded-lg hover:bg-primary transition-colors cursor-pointer"
        >
          <Plus size={16} />
          New Patient
        </button>
      </div>

      <nav className="flex-1 px-2 py-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container-low transition-colors mb-0.5"
          >
            <item.icon size={16} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border px-2 py-3 mt-auto">
        <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container-low">
          <Settings size={16} />
          Settings
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-on-surface-variant hover:bg-surface-container-low">
          <HelpCircle size={16} />
          Support
        </a>
      </div>
    </aside>
  );
}
