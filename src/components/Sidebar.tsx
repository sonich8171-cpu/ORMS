import React from 'react';
import {
  Briefcase,
  Users,
  ClipboardList,
  UserCheck,
  BarChart3,
  LayoutDashboard,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { NavigationTab } from '../types/recruitment';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'main' | 'modules' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'requisitions', label: 'Job Requisitions', icon: Briefcase, group: 'modules' },
  { id: 'candidates', label: 'Candidates', icon: Users, group: 'modules' },
  { id: 'applications', label: 'Application Tracking', icon: ClipboardList, group: 'modules' },
  { id: 'screening', label: 'Candidate Screening', icon: UserCheck, group: 'modules' },
  { id: 'reports', label: 'Recruitment Reports', icon: BarChart3, group: 'modules' },
  { id: 'test-cases', label: 'Test Cases', icon: FlaskConical, group: 'system' },
  { id: 'help', label: 'Help & About', icon: HelpCircle, group: 'system' },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, jobs, candidates, applications, resetDemoData } = useRecruitment();

  const getCount = (id: NavigationTab): number | null => {
    switch (id) {
      case 'requisitions':
        return jobs.length;
      case 'candidates':
        return candidates.length;
      case 'applications':
        return applications.length;
      case 'screening':
        return applications.filter((a) => a.screeningDecision === 'Pending').length;
      default:
        return null;
    }
  };

  const handleSelect = (tab: NavigationTab) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  const renderGroup = (title: string, group: NavItem['group']) => (
    <div className="mb-5">
      <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500">
        {title}
      </div>
      <nav className="space-y-0.5" aria-label={title}>
        {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const count = getCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#EFF6FF] text-[#0B57D0]'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#0B57D0]' : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`ml-2 text-xs font-mono tabular-nums ${
                    isActive ? 'text-[#0B57D0] font-semibold' : 'text-slate-500'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[260px]">
      <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] rounded"
        >
          <div className="w-8 h-8 rounded-md bg-[#0B57D0] text-white flex items-center justify-center font-display font-bold text-sm shrink-0">
            OR
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-slate-900 leading-tight whitespace-nowrap">
              Orane RMS
            </div>
            <div className="text-[11px] text-slate-500 leading-tight whitespace-nowrap">
              Talent &amp; Recruiting Suite
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {renderGroup('Overview', 'main')}
        {renderGroup('Recruiting Modules', 'modules')}
        {renderGroup('Verification & Info', 'system')}
      </div>

      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          Reset Session Demo Data
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
