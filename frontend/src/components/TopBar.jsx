import { Search, Bell, HelpCircle, User } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="h-14 bg-white border-b border-border flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        <span className="font-semibold text-primary-container text-base tracking-tight">
          Clinical Intelligence
        </span>
      </div>

      <div className="flex items-center gap-2 flex-1 max-w-md mx-8">
        <div className="flex items-center gap-2 bg-surface-container-low border border-border rounded-lg px-3 py-1.5 w-full">
          <Search size={16} className="text-outline" />
          <input
            type="text"
            placeholder="Search patients, rooms, or IDs..."
            className="bg-transparent border-none outline-none text-sm w-full text-on-surface placeholder:text-outline"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="p-2 rounded-lg hover:bg-surface-container-low text-on-surface-variant transition-colors">
          <Bell size={18} />
        </button>
        <button className="p-2 rounded-lg hover:bg-surface-container-low text-on-surface-variant transition-colors">
          <HelpCircle size={18} />
        </button>
        <button className="p-2 rounded-lg hover:bg-surface-container-low text-on-surface-variant transition-colors">
          <User size={18} />
        </button>
      </div>
    </header>
  );
}
