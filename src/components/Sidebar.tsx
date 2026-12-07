import React, { useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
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
  const { activeTab, setActiveTab, jobs, candidates, applications, resetDemoData } =
    useRecruitment();
  const [collapsed, setCollapsed] = useState(false);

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

  const renderGroup = (title: string, group: NavItem['group'], isCollapsed: boolean) => (
    <div className="mb-5">
      {!isCollapsed && (
        <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
          {title}
        </div>
      )}
      <nav className="space-y-1" aria-label={title}>
        {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const count = getCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              title={isCollapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
              } text-sm font-medium rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                isActive
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className={`flex items-center ${isCollapsed ? '' : 'gap-2.5 truncate'}`}>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && count !== null && (
                <span
                  className={`ml-2 text-xs font-mono tabular-nums ${
                    isActive ? 'text-blue-100 font-semibold' : 'text-slate-400'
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

  const renderSidebarBody = (isCollapsed: boolean, isMobile = false) => (
    <div
      className={`flex flex-col h-full bg-[#101828] text-slate-100 border-r border-slate-800 transition-all duration-200 ${
        isCollapsed ? 'w-[76px]' : 'w-[264px]'
      }`}
    >
      {/* Brand + Collapse Header */}
      <div
        className={`flex items-center ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        } h-16 border-b border-slate-800 shrink-0`}
      >
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
          title="Orane RMS Dashboard"
        >
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-display font-bold text-sm shrink-0">
            OR
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-white leading-tight whitespace-nowrap">
                Orane RMS
              </div>
              <div className="text-[11px] text-slate-400 leading-tight whitespace-nowrap">
                Talent &amp; Recruiting Suite
              </div>
            </div>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          !isCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden lg:inline-flex p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {isCollapsed && !isMobile && (
        <div className="px-2 pt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {renderGroup('Overview', 'main', isCollapsed)}
        {renderGroup('Recruiting Modules', 'modules', isCollapsed)}
        {renderGroup('Verification & Info', 'system', isCollapsed)}
      </div>

      {/* Footer Action */}
      <div className="p-3 border-t border-slate-800 bg-[#0B1120]/60">
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            onCloseMobile();
          }}
          title={isCollapsed ? 'Reset Session Demo Data' : undefined}
          className={`w-full flex items-center justify-center ${
            isCollapsed ? 'px-2 py-2' : 'gap-2 px-3 py-2'
          } text-xs font-medium text-slate-200 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap`}
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          {!isCollapsed && <span>Reset Session Demo Data</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{renderSidebarBody(collapsed, false)}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{renderSidebarBody(false, true)}</div>
        </div>
      )}
    </>
  );
};
