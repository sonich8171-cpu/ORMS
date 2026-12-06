import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { NavigationTab } from '../types/recruitment';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
  onPrimaryAction?: () => void;
}

const TAB_TITLES: Record<NavigationTab, string> = {
  dashboard: 'Executive Recruiting Overview',
  requisitions: 'Job Requisition Management',
  candidates: 'Candidate Management',
  applications: 'Application Tracking',
  screening: 'Candidate Screening',
  reports: 'Recruitment Reports',
  'test-cases': 'System Test Cases',
  help: 'Help & System Documentation',
};

const TAB_CTA: Partial<Record<NavigationTab, { label: string; targetTab?: NavigationTab }>> = {
  dashboard: { label: 'New Job Requisition', targetTab: 'requisitions' },
  requisitions: { label: 'Create Job Requisition' },
  candidates: { label: 'Add Candidate' },
  applications: { label: 'Submit Application' },
};

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu, onPrimaryAction }) => {
  const { activeTab, setActiveTab } = useRecruitment();
  const cta = TAB_CTA[activeTab];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
            Orane Recruitment Management System
          </span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {cta && (
          <button
            type="button"
            onClick={() => {
              if (onPrimaryAction) {
                onPrimaryAction();
              } else if (cta.targetTab) {
                setActiveTab(cta.targetTab);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0B57D0] hover:bg-[#0947AD] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{cta.label}</span>
          </button>
        )}
      </div>
    </header>
  );
};
