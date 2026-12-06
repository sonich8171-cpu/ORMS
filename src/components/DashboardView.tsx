import React from 'react';
import { ArrowRight, Briefcase, CheckCircle2, UserCheck, Users } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { ApplicationStatusTag, DemoDataMarker, ScreeningDecisionTag } from './StatusBadge';

export const DashboardView: React.FC = () => {
  const {
    jobs,
    candidates,
    applications,
    setActiveTab,
    setFocusedApplicationId,
    setFocusedJobId,
  } = useRecruitment();

  const totalOpenings = jobs.reduce((sum, job) => sum + job.openings, 0);
  const totalCandidates = candidates.length;
  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
  const selectedCount = applications.filter((a) => a.status === 'Selected').length;

  const statusCounts = {
    Applied: applications.filter((a) => a.status === 'Applied').length,
    Screening: applications.filter((a) => a.status === 'Screening').length,
    Shortlisted: shortlistedCount,
    Interview: applications.filter((a) => a.status === 'Interview').length,
    Selected: selectedCount,
    Rejected: applications.filter((a) => a.status === 'Rejected').length,
  };

  const kpis = [
    {
      label: 'Total Vacancies',
      value: totalOpenings,
      subtext: `${jobs.length} active job requisitions`,
      icon: Briefcase,
      accent: 'text-[#0B57D0] bg-[#EFF6FF]',
      target: 'requisitions' as const,
    },
    {
      label: 'Total Candidates',
      value: totalCandidates,
      subtext: `${applications.length} linked applications`,
      icon: Users,
      accent: 'text-[#0B57D0] bg-[#EFF6FF]',
      target: 'candidates' as const,
    },
    {
      label: 'Shortlisted Candidates',
      value: shortlistedCount,
      subtext: `${statusCounts.Interview} currently in interview`,
      icon: UserCheck,
      accent: 'text-indigo-700 bg-indigo-50',
      target: 'applications' as const,
    },
    {
      label: 'Selected Candidates',
      value: selectedCount,
      subtext: `${statusCounts.Rejected} closed as rejected`,
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50',
      target: 'reports' as const,
    },
  ];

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
      detail: `${shortlistedCount + statusCounts.Interview} active`,
      tab: 'applications' as const,
    },
    {
      step: '06',
      title: 'Select or Reject',
      detail: `${selectedCount} selected`,
      tab: 'reports' as const,
    },
  ];

  const recentApplications = applications.slice(0, 6);

  return (
    <div className="space-y-6">
      <section aria-label="Key recruitment metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => setActiveTab(kpi.target)}
              className="text-left bg-white border border-slate-200 rounded-lg p-5 hover:border-blue-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                  <div className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                    {kpi.value}
                  </div>
                </div>
                <div className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${kpi.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
                <span>{kpi.subtext}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
            </button>
          );
        })}
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              End-to-End Recruiting Workflow
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every stage reads and updates the same live job, candidate, and application records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="text-xs font-medium text-[#0B57D0] hover:underline whitespace-nowrap self-start sm:self-auto"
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
              className="text-left p-3 rounded-md border border-slate-200 bg-slate-50/60 hover:bg-[#EFF6FF]/60 hover:border-blue-300 transition-colors"
            >
              <div className="font-mono text-[11px] font-semibold text-[#0B57D0]">
                Step {item.step}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                {item.title}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">{item.detail}</div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Recent Application Pipeline Activity
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any row to review screening details or update application status.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="text-xs font-medium text-[#0B57D0] hover:underline whitespace-nowrap"
            >
              Open Tracker
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 px-4">App ID</th>
                  <th className="py-2.5 px-4">Candidate</th>
                  <th className="py-2.5 px-4">Position</th>
                  <th className="py-2.5 px-4">Screening</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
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
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {app.id}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-slate-900 flex items-center gap-2">
                          <span>{candidate?.name ?? app.candidateId}</span>
                          <DemoDataMarker isDemo={app.isDemo} />
                        </div>
                        <div className="text-xs text-slate-500">{candidate?.email}</div>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-700">
                        <div>{job?.title ?? app.jobId}</div>
                        <div className="text-slate-500 font-mono">{app.jobId}</div>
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

        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Active Requisitions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Openings and applicant volume
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('requisitions')}
              className="text-xs font-medium text-[#0B57D0] hover:underline whitespace-nowrap"
            >
              Manage Jobs
            </button>
          </div>

          <div className="divide-y divide-slate-200">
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
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm text-slate-900">{job.title}</div>
                    <DemoDataMarker isDemo={job.isDemo} />
                  </div>
                  <div className="mt-1 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono">{job.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{job.openings} openings</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-600 tabular-nums flex items-center gap-3">
                    <span>{appCount} applicants</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-emerald-700 font-medium">{selectedForJob} selected</span>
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
