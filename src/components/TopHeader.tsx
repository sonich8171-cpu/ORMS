import React from 'react';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { useTheme } from '../context/ThemeContext';
import { NavigationTab } from '../types/recruitment';
import { UserProfileMenu } from './UserProfileMenu';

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
  const { theme, toggleTheme } = useTheme();
  const cta = TAB_CTA[activeTab];

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-md"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
            Orane Recruitment Management System
          </span>
          <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-[#101828] dark:text-white truncate">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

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
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{cta.label}</span>
            <span className="sm:hidden">New</span>
          </button>
        )}

        <UserProfileMenu />
      </div>
    </header>
  );
};
