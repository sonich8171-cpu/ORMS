import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { APPLICATION_STATUSES, ApplicationStatus } from '../types/recruitment';
import { ReportBCandidateStatusAnalysis } from './ReportBCandidateStatusAnalysis';

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Applied: '#64748B',
  Screening: '#0284C7',
  Shortlisted: '#2563EB',
  Interview: '#7C3AED',
  Selected: '#059669',
  Rejected: '#E11D48',
};

const STATUS_DESCRIPTIONS: Record<ApplicationStatus, string> = {
  Applied: 'Application submitted and awaiting initial HR screening.',
  Screening: 'Under qualification, experience, and skills evaluation.',
  Shortlisted: 'Passed screening and approved for interview scheduling.',
  Interview: 'Active interview rounds or final panel evaluation.',
  Selected: 'Candidate selected and approved for offer extension.',
  Rejected: 'Application closed at screening or post-interview stage.',
};

function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const ReportsView: React.FC = () => {
  const { jobs, candidates, applications } = useRecruitment();

  const totalOpenings = jobs.reduce((sum, j) => sum + j.openings, 0);
  const totalApplications = applications.length;
  const selectedTotal = applications.filter((a) => a.status === 'Selected').length;
  const shortlistedPlusTotal = applications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Interview' || a.status === 'Selected'
  ).length;

  const jobReportRows = useMemo(() => {
    return jobs.map((job) => {
      const jobApps = applications.filter((a) => a.jobId === job.id);
      const byStatus: Record<ApplicationStatus, number> = {
        Applied: 0,
        Screening: 0,
        Shortlisted: 0,
        Interview: 0,
        Selected: 0,
        Rejected: 0,
      };
      for (const app of jobApps) {
        byStatus[app.status] += 1;
      }
      return {
        job,
        byStatus,
        total: jobApps.length,
      };
    });
  }, [jobs, applications]);

  const maxJobApps = useMemo(
    () => Math.max(1, ...jobReportRows.map((r) => r.total)),
    [jobReportRows]
  );

  const statusReportRows = useMemo(() => {
    return APPLICATION_STATUSES.map((status) => {
      const count = applications.filter((a) => a.status === status).length;
      const share = totalApplications > 0 ? (count / totalApplications) * 100 : 0;
      return {
        status,
        count,
        share,
        color: STATUS_COLORS[status],
        description: STATUS_DESCRIPTIONS[status],
      };
    });
  }, [applications, totalApplications]);

  const candidatesWithoutApps = useMemo(
    () => candidates.filter((c) => !applications.some((a) => a.candidateId === c.id)).length,
    [candidates, applications]
  );

  const maxStatusCount = useMemo(
    () => Math.max(1, ...statusReportRows.map((r) => r.count)),
    [statusReportRows]
  );

  const handleExportJobReport = () => {
    downloadCSV(
      'orane_applications_by_job_position.csv',
      [
        'Job ID',
        'Job Title',
        'Department',
        'Openings',
        ...APPLICATION_STATUSES,
        'Total Applications',
      ],
      jobReportRows.map((r) => [
        r.job.id,
        r.job.title,
        r.job.department,
        r.job.openings,
        ...APPLICATION_STATUSES.map((s) => r.byStatus[s]),
        r.total,
      ])
    );
  };

  const handleExportStatusReport = () => {
    downloadCSV(
      'orane_candidates_by_application_status.csv',
      ['Application Status', 'Count', 'Share (%)', 'Stage Definition'],
      statusReportRows.map((r) => [r.status, r.count, r.share.toFixed(1), r.description])
    );
  };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Requisitions</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#101828] dark:text-white tabular-nums">
            {jobs.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Openings</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#101828] dark:text-white tabular-nums">
            {totalOpenings}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Candidates</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#101828] dark:text-white tabular-nums">
            {candidates.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Applications</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#2563EB] dark:text-blue-400 tabular-nums">
            {totalApplications}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Shortlist-to-Offer Rate</div>
          <div className="mt-1 font-display text-2xl font-bold text-[#059669] dark:text-emerald-400 tabular-nums">
            {shortlistedPlusTotal > 0
              ? `${Math.round((selectedTotal / shortlistedPlusTotal) * 100)}%`
              : '0%'}
          </div>
        </div>
      </section>

      <nav
        aria-label="Report sections"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs"
      >
        <span className="font-semibold text-slate-500 dark:text-slate-400">Report Sections:</span>
        <a
          href="#report-a-job-position"
          className="font-medium text-[#2563EB] dark:text-blue-400 hover:underline"
        >
          Report A: Applications by Job Position
        </a>
        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
          ·
        </span>
        <a
          href="#report-b-application-status"
          className="font-medium text-[#2563EB] dark:text-blue-400 hover:underline"
        >
          Report B: Candidates by Application Status
        </a>
        <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
          ·
        </span>
        <a
          href="#report-b-status-analysis"
          className="font-medium text-[#2563EB] dark:text-blue-400 hover:underline"
        >
          Report B: Candidate Recruitment Status Analysis
        </a>
      </nav>

      {/* Report A: Applications by Job Position */}
      <section
        id="report-a-job-position"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
              Report A: Applications by Job Position
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live breakdown of application volume and pipeline progression across every job requisition.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportJobReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {APPLICATION_STATUSES.map((status) => (
              <div key={status} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: STATUS_COLORS[status] }}
                />
                <span>{status}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {jobReportRows.map((row) => {
              const barWidthPct = (row.total / maxJobApps) * 100;
              return (
                <div key={row.job.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                  <div className="md:col-span-4 text-xs">
                    <div className="font-semibold text-[#101828] dark:text-white truncate">{row.job.title}</div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {row.job.id} · {row.job.openings} openings
                    </div>
                  </div>
                  <div className="md:col-span-7">
                    <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden flex items-center">
                      {row.total > 0 ? (
                        <div
                          className="h-full flex overflow-hidden rounded"
                          style={{ width: `${Math.max(barWidthPct, 4)}%` }}
                        >
                          {APPLICATION_STATUSES.map((st) => {
                            const count = row.byStatus[st];
                            if (count === 0) return null;
                            const segPct = (count / row.total) * 100;
                            return (
                              <div
                                key={st}
                                title={`${row.job.title} — ${st}: ${count}`}
                                style={{
                                  width: `${segPct}%`,
                                  backgroundColor: STATUS_COLORS[st],
                                }}
                                className="h-full transition-all duration-200"
                              />
                            );
                          })}
                        </div>
                      ) : (
                        <span className="px-2 text-[11px] text-slate-400 dark:text-slate-500">No applications</span>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-1 text-right font-mono text-xs font-semibold text-[#101828] dark:text-white tabular-nums">
                    {row.total}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4">Job ID</th>
                <th className="py-2.5 px-4">Job Position</th>
                <th className="py-2.5 px-4 text-right">Openings</th>
                {APPLICATION_STATUSES.map((st) => (
                  <th key={st} className="py-2.5 px-3 text-right">
                    {st}
                  </th>
                ))}
                <th className="py-2.5 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {jobReportRows.map((row) => (
                <tr key={row.job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">{row.job.id}</td>
                  <td className="py-2.5 px-4 font-medium text-[#101828] dark:text-white">{row.job.title}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.job.openings}
                  </td>
                  {APPLICATION_STATUSES.map((st) => (
                    <td key={st} className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.byStatus[st]}
                    </td>
                  ))}
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#101828] dark:text-white tabular-nums">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#101828] dark:text-white">
                <td className="py-3 px-4" colSpan={2}>
                  Summary Totals ({jobs.length} Requisitions)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">{totalOpenings}</td>
                {APPLICATION_STATUSES.map((st) => (
                  <td key={st} className="py-3 px-3 text-right font-mono tabular-nums">
                    {applications.filter((a) => a.status === st).length}
                  </td>
                ))}
                <td className="py-3 px-4 text-right font-mono text-[#2563EB] dark:text-blue-400 tabular-nums">
                  {totalApplications}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Report B: Candidates by Application Status */}
      <section
        id="report-b-application-status"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
              Report B: Candidates by Application Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distribution of candidate applications across the 6 recruitment lifecycle stages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportStatusReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
          {statusReportRows.map((row) => {
            const widthPct = (row.count / maxStatusCount) * 100;
            return (
              <div key={row.status} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <div className="md:col-span-3 flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: row.color }}
                  />
                  <span>{row.status}</span>
                </div>
                <div className="md:col-span-7">
                  <div className="h-5 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                    <div
                      className="h-full rounded transition-all duration-200"
                      style={{
                        width: `${row.count > 0 ? Math.max(widthPct, 2) : 0}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
                <div className="md:col-span-2 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                  <span className="font-semibold text-[#101828] dark:text-white">{row.count}</span>{' '}
                  <span className="text-slate-500 dark:text-slate-400">({row.share.toFixed(1)}%)</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4">Application Status</th>
                <th className="py-2.5 px-4">Stage Definition</th>
                <th className="py-2.5 px-4 text-right">Candidates / Apps</th>
                <th className="py-2.5 px-4 text-right">Share (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {statusReportRows.map((row) => (
                <tr key={row.status} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                  <td className="py-2.5 px-4 font-semibold text-[#101828] dark:text-white">{row.status}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{row.description}</td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#101828] dark:text-white tabular-nums">
                    {row.count}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    {row.share.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#101828] dark:text-white">
                <td className="py-3 px-4" colSpan={2}>
                  Total Tracked Applications
                  {candidatesWithoutApps > 0
                    ? ` (${candidatesWithoutApps} registered candidate(s) not yet submitted)`
                    : ''}
                </td>
                <td className="py-3 px-4 text-right font-mono text-[#2563EB] dark:text-blue-400 tabular-nums">
                  {totalApplications}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {totalApplications > 0 ? '100.0%' : '0.0%'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Report B: Candidate Recruitment Status Analysis */}
      <ReportBCandidateStatusAnalysis />
    </div>
  );
};
