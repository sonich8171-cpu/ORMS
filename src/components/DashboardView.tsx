import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  ClipboardList,
  Layers,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRecruitment } from '../context/RecruitmentContext';
import { APPLICATION_STATUSES, ApplicationStatus } from '../types/recruitment';
import { ApplicationStatusTag, DemoDataMarker, ScreeningDecisionTag } from './StatusBadge';

interface DashboardViewProps {
  onQuickAddJob?: () => void;
  onQuickAddCandidate?: () => void;
}

const STAGE_BAR_COLORS: Record<ApplicationStatus, string> = {
  Applied: '#64748B',
  Screening: '#0284C7',
  Shortlisted: '#2563EB',
  Interview: '#7C3AED',
  Selected: '#059669',
  Rejected: '#E11D48',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  onQuickAddJob,
  onQuickAddCandidate,
}) => {
  const { user } = useAuth();
  const {
    jobs,
    candidates,
    applications,
    setActiveTab,
    setFocusedApplicationId,
    setFocusedJobId,
  } = useRecruitment();

  const userName = user?.displayName || user?.email?.split('@')[0] || 'Recruiter';

  const totalOpenings = useMemo(
    () => jobs.reduce((sum, job) => sum + job.openings, 0),
    [jobs]
  );

  const statusCounts = useMemo(() => {
    const map: Record<ApplicationStatus, number> = {
      Applied: 0,
      Screening: 0,
      Shortlisted: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };
    for (const app of applications) {
      map[app.status] += 1;
    }
    return map;
  }, [applications]);

  const onHoldCount = useMemo(
    () =>
      applications.filter(
        (a) =>
          (a.status as string) === 'On Hold' ||
          (a.screeningDecision === 'On Hold' &&
            a.status !== 'Selected' &&
            a.status !== 'Rejected')
      ).length,
    [applications]
  );

  const shortlistedPlusTotal =
    statusCounts.Shortlisted + statusCounts.Interview + statusCounts.Selected;
  const shortlistToOfferRate =
    shortlistedPlusTotal > 0
      ? Math.round((statusCounts.Selected / shortlistedPlusTotal) * 100)
      : 0;

  const activePipelineCount =
    statusCounts.Applied +
    statusCounts.Screening +
    statusCounts.Shortlisted +
    statusCounts.Interview;

  const linkedCandidatesCount = useMemo(
    () => candidates.filter((c) => applications.some((a) => a.candidateId === c.id)).length,
    [candidates, applications]
  );

  const kpis = [
    {
      label: 'Active Requisitions',
      value: jobs.length,
      subtext: `${jobs.length} open role templates`,
      icon: Layers,
      accent: 'text-[#101828] dark:text-slate-100 bg-slate-100 dark:bg-slate-800',
      target: 'requisitions' as const,
    },
    {
      label: 'Total Openings',
      value: totalOpenings,
      subtext: `${statusCounts.Selected} seats filled so far`,
      icon: Briefcase,
      accent: 'text-[#2563EB] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
      target: 'requisitions' as const,
    },
    {
      label: 'Total Candidates',
      value: candidates.length,
      subtext: `${linkedCandidatesCount} linked to applications`,
      icon: Users,
      accent: 'text-[#7C3AED] dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60',
      target: 'candidates' as const,
    },
    {
      label: 'Total Applications',
      value: applications.length,
      subtext: `${activePipelineCount} active in pipeline`,
      icon: ClipboardList,
      accent: 'text-[#2563EB] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60',
      target: 'applications' as const,
    },
    {
      label: 'Shortlist-to-Offer Rate',
      value: `${shortlistToOfferRate}%`,
      subtext: `${statusCounts.Selected} selected of ${shortlistedPlusTotal} shortlisted+`,
      icon: Award,
      accent: 'text-[#059669] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
      target: 'reports' as const,
    },
  ];

  const maxStageCount = useMemo(
    () => Math.max(1, ...APPLICATION_STATUSES.map((s) => statusCounts[s])),
    [statusCounts]
  );

  const requisitionChartRows = useMemo(() => {
    return jobs.map((job) => {
      const jobApps = applications.filter((a) => a.jobId === job.id);
      const selected = jobApps.filter((a) => a.status === 'Selected').length;
      const inProgress = jobApps.filter(
        (a) => a.status !== 'Selected' && a.status !== 'Rejected'
      ).length;
      return {
        job,
        totalApps: jobApps.length,
        selected,
        inProgress,
      };
    });
  }, [jobs, applications]);

  const maxReqVolume = useMemo(
    () => Math.max(1, ...requisitionChartRows.map((r) => Math.max(r.totalApps, r.job.openings))),
    [requisitionChartRows]
  );

  // Donut ring geometry for pipeline status distribution
  const donutSegments = useMemo(() => {
    const total = applications.length;
    if (total === 0) return [];
    const radius = 44;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    return APPLICATION_STATUSES.map((status) => {
      const count = statusCounts[status];
      const fraction = count / total;
      const length = fraction * circumference;
      const seg = {
        status,
        count,
        pct: fraction * 100,
        color: STAGE_BAR_COLORS[status],
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    }).filter((s) => s.count > 0);
  }, [applications.length, statusCounts]);

  const workflowSteps = [
    {
      step: '01',
      title: 'Create Job Vacancy',
      detail: `${jobs.length} requisitions`,
      tab: 'requisitions' as const,
    },
    {
      step: '02',
      title: 'Add Candidate',
      detail: `${candidates.length} profiles`,
      tab: 'candidates' as const,
    },
    {
      step: '03',
      title: 'Submit Application',
      detail: `${statusCounts.Applied} applied`,
      tab: 'applications' as const,
    },
    {
      step: '04',
      title: 'Screen Candidate',
      detail: `${statusCounts.Screening} in screening`,
      tab: 'screening' as const,
    },
    {
      step: '05',
      title: 'Shortlist & Interview',
      detail: `${statusCounts.Shortlisted + statusCounts.Interview} active`,
      tab: 'applications' as const,
    },
    {
      step: '06',
      title: 'Select or Reject',
      detail: `${statusCounts.Selected} selected`,
      tab: 'reports' as const,
    },
  ];

  const recentApplications = applications.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#101828] dark:text-white tracking-tight">
            Welcome back, {userName}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tracking {totalOpenings} openings across {jobs.length} active requisitions with{' '}
            <span className="font-semibold text-[#101828] dark:text-slate-200 tabular-nums">
              {activePipelineCount}
            </span>{' '}
            candidates moving through active stages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => (onQuickAddJob ? onQuickAddJob() : setActiveTab('requisitions'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Job Requisition</span>
          </button>
          <button
            type="button"
            onClick={() => (onQuickAddCandidate ? onQuickAddCandidate() : setActiveTab('candidates'))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-[#101828] dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 shrink-0 text-[#7C3AED] dark:text-violet-400" />
            <span>Add Candidate</span>
          </button>
        </div>
      </section>

      {/* 5 KPI Cards */}
      <section
        aria-label="Key recruitment metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => setActiveTab(kpi.target)}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5 hover:border-[#2563EB]/60 dark:hover:border-blue-500/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                    {kpi.label}
                  </div>
                  <div className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#101828] dark:text-white tabular-nums">
                    {kpi.value}
                  </div>
                </div>
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${kpi.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                <span className="truncate">{kpi.subtext}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Analytics Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Pipeline Distribution & Donut Chart */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                Recruitment Pipeline Analytics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live stage distribution across {applications.length} tracked applications (
                {onHoldCount} currently on hold in screening)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Full Reports
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* SVG Donut Ring */}
            <div className="md:col-span-5 flex flex-col items-center justify-center">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r="44"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.status}
                      cx="56"
                      cy="56"
                      r="44"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-2xl font-bold text-[#101828] dark:text-white tabular-nums">
                    {applications.length}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Applications
                  </span>
                </div>
              </div>
            </div>

            {/* Stage Breakdown Bars */}
            <div className="md:col-span-7 space-y-2.5">
              {APPLICATION_STATUSES.map((status) => {
                const count = statusCounts[status];
                const share = applications.length > 0 ? (count / applications.length) * 100 : 0;
                const barWidth = (count / maxStageCount) * 100;
                return (
                  <div key={status} className="grid grid-cols-12 gap-2 items-center text-xs">
                    <div className="col-span-4 flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: STAGE_BAR_COLORS[status] }}
                      />
                      <span className="truncate">{status}</span>
                    </div>
                    <div className="col-span-5">
                      <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{
                            width: `${count > 0 ? Math.max(barWidth, 5) : 0}%`,
                            backgroundColor: STAGE_BAR_COLORS[status],
                          }}
                        />
                      </div>
                    </div>
                    <div className="col-span-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-[#101828] dark:text-white">{count}</span>{' '}
                      <span className="text-slate-400 text-[11px]">({share.toFixed(0)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Requisition Demand vs. Applications Chart */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                Applicant Volume by Role
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Applications received vs. target openings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Track Stages
            </button>
          </div>

          <div className="space-y-3.5 my-auto">
            {requisitionChartRows.slice(0, 5).map((row) => {
              const appsPct = (row.totalApps / maxReqVolume) * 100;
              const selectedPct = (row.selected / maxReqVolume) * 100;
              return (
                <div key={row.job.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#101828] dark:text-slate-100 truncate">
                      {row.job.title}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {row.totalApps} apps · {row.selected}/{row.job.openings} hired
                    </span>
                  </div>
                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    <div
                      className="h-full bg-[#2563EB]/30 dark:bg-blue-500/35 rounded-full transition-all duration-200"
                      style={{ width: `${row.totalApps > 0 ? Math.max(appsPct, 6) : 0}%` }}
                    />
                    {row.selected > 0 && (
                      <div
                        className="h-full bg-[#059669] rounded-full absolute top-0 left-0 transition-all duration-200"
                        style={{ width: `${Math.max(selectedPct, 4)}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]/40 inline-block" />
              Total Applicants
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#059669] inline-block" />
              Selected Candidates
            </span>
          </div>
        </div>
      </section>

      {/* End-to-End Recruiting Workflow */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
              End-to-End Recruiting Workflow
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Every stage reads and updates the same live job, candidate, and application records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            View Live Reports
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {workflowSteps.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setActiveTab(item.tab)}
              className="text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-blue-50/70 dark:hover:bg-blue-950/30 hover:border-[#2563EB]/50 transition-colors"
            >
              <div className="font-mono text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">
                Step {item.step}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#101828] dark:text-white leading-snug">
                {item.title}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {item.detail}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Activities + Active Requisitions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                Recent Recruitment Activities
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Click any row to review screening details or update application status.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Open Tracker
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">App ID</th>
                  <th className="py-2.5 px-4">Candidate</th>
                  <th className="py-2.5 px-4">Position</th>
                  <th className="py-2.5 px-4">Screening</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {recentApplications.map((app) => {
                  const candidate = candidates.find((c) => c.id === app.candidateId);
                  const job = jobs.find((j) => j.id === app.jobId);
                  return (
                    <tr
                      key={app.id}
                      onClick={() => {
                        setFocusedApplicationId(app.id);
                        setActiveTab('screening');
                      }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        <div>{app.id}</div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500">
                          {app.updatedAt}
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#101828] dark:text-slate-100 flex items-center gap-2">
                          <span>{candidate?.name ?? app.candidateId}</span>
                          <DemoDataMarker isDemo={app.isDemo} />
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {candidate?.email}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                        <div>{job?.title ?? app.jobId}</div>
                        <div className="text-slate-500 dark:text-slate-400 font-mono">
                          {app.jobId}
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <ScreeningDecisionTag decision={app.screeningDecision} />
                      </td>
                      <td className="py-2.5 px-4">
                        <ApplicationStatusTag status={app.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
                Active Requisitions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Openings and applicant volume
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('requisitions')}
              className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Manage Jobs
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {jobs.slice(0, 6).map((job) => {
              const appCount = applications.filter((a) => a.jobId === job.id).length;
              const selectedForJob = applications.filter(
                (a) => a.jobId === job.id && a.status === 'Selected'
              ).length;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => {
                    setFocusedJobId(job.id);
                    setActiveTab('requisitions');
                  }}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm text-[#101828] dark:text-white">
                      {job.title}
                    </div>
                    <DemoDataMarker isDemo={job.isDemo} />
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono">{job.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{job.openings} openings</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums flex items-center gap-3">
                    <span>{appCount} applicants</span>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <span className="text-[#059669] dark:text-emerald-400 font-medium">
                      {selectedForJob} selected
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
