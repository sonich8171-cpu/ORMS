import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Download, TrendingUp, Users } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { APPLICATION_STATUSES, ApplicationStatus } from '../types/recruitment';

const PIPELINE_COLORS: Record<ApplicationStatus, string> = {
  Applied: '#64748B',
  Screening: '#0284C7',
  Shortlisted: '#2563EB',
  Interview: '#7C3AED',
  Selected: '#059669',
  Rejected: '#E11D48',
};

const ON_HOLD_COLOR = '#D97706';

type DateGroupingMode = 'appliedAt' | 'updatedAt';

function escapeCSVCell(val: string | number): string {
  return `"${String(val).replace(/"/g, '""')}"`;
}

function downloadMultiSectionCSV(filename: string, lines: string[]) {
  const csv = lines.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export const ReportBCandidateStatusAnalysis: React.FC = () => {
  const { jobs, applications } = useRecruitment();
  const [dateMode, setDateMode] = useState<DateGroupingMode>('appliedAt');

  const totalApplications = applications.length;

  const isOnHoldApp = (app: (typeof applications)[number]) =>
    (app.status as string) === 'On Hold' ||
    (app.screeningDecision === 'On Hold' &&
      app.status !== 'Selected' &&
      app.status !== 'Rejected');

  const statusMetrics = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      Applied: 0,
      Screening: 0,
      Shortlisted: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };
    let onHoldCount = 0;

    for (const app of applications) {
      if (app.status in counts) {
        counts[app.status] += 1;
      }
      if (isOnHoldApp(app)) {
        onHoldCount += 1;
      }
    }

    const pct = (count: number) =>
      totalApplications > 0 ? (count / totalApplications) * 100 : 0;

    return {
      total: totalApplications,
      counts,
      onHoldCount,
      pct,
    };
  }, [applications, totalApplications]);

  const summaryCards = useMemo(() => {
    const { counts, onHoldCount, pct } = statusMetrics;
    return [
      {
        label: 'Total Applications',
        count: totalApplications,
        share: totalApplications > 0 ? 100 : 0,
        accentText: 'text-[#2563EB] dark:text-blue-400',
        dotColor: '#2563EB',
        note: 'All tracked records',
      },
      {
        label: 'Applied',
        count: counts.Applied,
        share: pct(counts.Applied),
        accentText: 'text-[#101828] dark:text-white',
        dotColor: PIPELINE_COLORS.Applied,
        note: 'Awaiting screening',
      },
      {
        label: 'Screening',
        count: counts.Screening,
        share: pct(counts.Screening),
        accentText: 'text-sky-700 dark:text-sky-400',
        dotColor: PIPELINE_COLORS.Screening,
        note: 'HR evaluation stage',
      },
      {
        label: 'Shortlisted',
        count: counts.Shortlisted,
        share: pct(counts.Shortlisted),
        accentText: 'text-[#2563EB] dark:text-blue-400',
        dotColor: PIPELINE_COLORS.Shortlisted,
        note: 'Cleared for interview',
      },
      {
        label: 'Interview',
        count: counts.Interview,
        share: pct(counts.Interview),
        accentText: 'text-[#7C3AED] dark:text-violet-400',
        dotColor: PIPELINE_COLORS.Interview,
        note: 'Active panel rounds',
      },
      {
        label: 'Selected',
        count: counts.Selected,
        share: pct(counts.Selected),
        accentText: 'text-[#059669] dark:text-emerald-400',
        dotColor: PIPELINE_COLORS.Selected,
        note: 'Approved for hire',
      },
      {
        label: 'Rejected',
        count: counts.Rejected,
        share: pct(counts.Rejected),
        accentText: 'text-[#E11D48] dark:text-rose-400',
        dotColor: PIPELINE_COLORS.Rejected,
        note: 'Closed not suitable',
      },
      {
        label: 'On Hold',
        count: onHoldCount,
        share: pct(onHoldCount),
        accentText: 'text-[#D97706] dark:text-amber-400',
        dotColor: ON_HOLD_COLOR,
        note: 'Screening decision hold',
      },
    ];
  }, [statusMetrics, totalApplications]);

  const distributionRows = useMemo(() => {
    const base = APPLICATION_STATUSES.map((status) => ({
      key: status,
      label: status,
      count: statusMetrics.counts[status],
      share: statusMetrics.pct(statusMetrics.counts[status]),
      color: PIPELINE_COLORS[status],
      isSubsetFlag: false,
    }));
    const holdRow = {
      key: 'On Hold',
      label: 'On Hold',
      count: statusMetrics.onHoldCount,
      share: statusMetrics.pct(statusMetrics.onHoldCount),
      color: ON_HOLD_COLOR,
      isSubsetFlag: true,
    };
    return [...base, holdRow];
  }, [statusMetrics]);

  const maxChartCount = useMemo(
    () => Math.max(1, ...distributionRows.map((r) => r.count)),
    [distributionRows]
  );

  const jobSummaryRows = useMemo(() => {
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
      let onHold = 0;

      for (const app of jobApps) {
        if (app.status in byStatus) {
          byStatus[app.status] += 1;
        }
        if (isOnHoldApp(app)) {
          onHold += 1;
        }
      }

      const fillPct =
        job.openings > 0 ? Math.min(100, (byStatus.Selected / job.openings) * 100) : 0;

      return {
        job,
        byStatus,
        onHold,
        total: jobApps.length,
        fillPct,
      };
    });
  }, [jobs, applications]);

  const dateSummaryRows = useMemo(() => {
    const grouped = new Map<
      string,
      {
        date: string;
        byStatus: Record<ApplicationStatus, number>;
        onHold: number;
        total: number;
      }
    >();

    for (const app of applications) {
      const rawDate = (dateMode === 'appliedAt' ? app.appliedAt : app.updatedAt)?.trim();
      const dateKey = rawDate || 'Unspecified Date';
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, {
          date: dateKey,
          byStatus: {
            Applied: 0,
            Screening: 0,
            Shortlisted: 0,
            Interview: 0,
            Selected: 0,
            Rejected: 0,
          },
          onHold: 0,
          total: 0,
        });
      }
      const bucket = grouped.get(dateKey)!;
      if (app.status in bucket.byStatus) {
        bucket.byStatus[app.status] += 1;
      }
      if (isOnHoldApp(app)) {
        bucket.onHold += 1;
      }
      bucket.total += 1;
    }

    return Array.from(grouped.values()).sort((a, b) => {
      if (a.date === 'Unspecified Date') return 1;
      if (b.date === 'Unspecified Date') return -1;
      return a.date.localeCompare(b.date);
    });
  }, [applications, dateMode]);

  const hasAvailableDates = useMemo(
    () =>
      dateSummaryRows.some(
        (row) => row.date !== 'Unspecified Date' && row.date.trim().length > 0
      ),
    [dateSummaryRows]
  );

  const maxDateTotal = useMemo(
    () => Math.max(1, ...dateSummaryRows.map((d) => d.total)),
    [dateSummaryRows]
  );

  const insights = useMemo(() => {
    const totalOpenings = jobs.reduce((sum, j) => sum + j.openings, 0);
    const { counts, onHoldCount, pct } = statusMetrics;
    const fillRate = totalOpenings > 0 ? (counts.Selected / totalOpenings) * 100 : 0;

    const openReqsStillHiring = jobSummaryRows.filter(
      (r) => r.byStatus.Selected < r.job.openings
    );
    const zeroSelectedReqs = jobSummaryRows.filter((r) => r.byStatus.Selected === 0);

    const activeStages: { stage: ApplicationStatus; count: number }[] = [
      { stage: 'Applied', count: counts.Applied },
      { stage: 'Screening', count: counts.Screening },
      { stage: 'Shortlisted', count: counts.Shortlisted },
      { stage: 'Interview', count: counts.Interview },
    ];
    const topBottleneck = activeStages.reduce(
      (max, curr) => (curr.count > max.count ? curr : max),
      activeStages[0]
    );

    const activeCount =
      counts.Applied + counts.Screening + counts.Shortlisted + counts.Interview;

    const holdReqs = jobSummaryRows
      .filter((r) => r.onHold > 0)
      .map((r) => `${r.job.id} (${r.onHold})`);

    return {
      totalOpenings,
      fillRate,
      openReqsCount: openReqsStillHiring.length,
      zeroSelectedNames: zeroSelectedReqs.map((r) => `${r.job.title} (${r.job.id})`),
      topBottleneck,
      activeCount,
      activeShare: pct(activeCount),
      selectedShare: pct(counts.Selected),
      rejectedShare: pct(counts.Rejected),
      onHoldCount,
      onHoldShare: pct(onHoldCount),
      holdReqs,
    };
  }, [jobs, jobSummaryRows, statusMetrics]);

  const handleExportCSV = () => {
    const lines: string[] = [];
    const row = (cells: (string | number)[]) => cells.map(escapeCSVCell).join(',');

    lines.push(row(['Report B: Candidate Recruitment Status Analysis']));
    lines.push(row(['Generated From', 'Orane Recruitment Management System (Simulated Session Data)']));
    lines.push('');

    lines.push(row(['1. Overall Status Breakdown']));
    lines.push(row(['Status', 'Count', 'Percentage (%)', 'Classification']));
    lines.push(
      row(['Total Applications', totalApplications, totalApplications > 0 ? '100.0' : '0.0', 'Baseline'])
    );
    for (const item of distributionRows) {
      lines.push(
        row([
          item.label,
          item.count,
          item.share.toFixed(1),
          item.isSubsetFlag ? 'Screening Decision Hold (Active Pipeline)' : 'Primary Pipeline Stage',
        ])
      );
    }
    lines.push('');

    lines.push(row(['2. Job-Position-Wise Candidate Status Summary']));
    lines.push(
      row([
        'Job ID',
        'Job Position',
        'Department',
        'Openings',
        'Applied',
        'Screening',
        'Shortlisted',
        'Interview',
        'Selected',
        'Rejected',
        'On Hold',
        'Total Applications',
        'Vacancy Fill (%)',
      ])
    );
    for (const r of jobSummaryRows) {
      lines.push(
        row([
          r.job.id,
          r.job.title,
          r.job.department,
          r.job.openings,
          r.byStatus.Applied,
          r.byStatus.Screening,
          r.byStatus.Shortlisted,
          r.byStatus.Interview,
          r.byStatus.Selected,
          r.byStatus.Rejected,
          r.onHold,
          r.total,
          r.fillPct.toFixed(1),
        ])
      );
    }
    lines.push('');

    lines.push(
      row([
        `3. Date-Wise Recruitment Pipeline Summary (${
          dateMode === 'appliedAt' ? 'By Applied Date' : 'By Last Updated Date'
        })`,
      ])
    );
    lines.push(
      row([
        'Date',
        'Applied',
        'Screening',
        'Shortlisted',
        'Interview',
        'Selected',
        'Rejected',
        'On Hold',
        'Total Applications',
      ])
    );
    for (const d of dateSummaryRows) {
      lines.push(
        row([
          d.date,
          d.byStatus.Applied,
          d.byStatus.Screening,
          d.byStatus.Shortlisted,
          d.byStatus.Interview,
          d.byStatus.Selected,
          d.byStatus.Rejected,
          d.onHold,
          d.total,
        ])
      );
    }

    downloadMultiSectionCSV('orane_report_b_candidate_recruitment_status_analysis.csv', lines);
  };

  return (
    <section
      id="report-b-status-analysis"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-[#101828] dark:text-white">
            Report B: Candidate Recruitment Status Analysis
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Live status counts, percentage distribution, position-wise and date-wise pipeline breakdown, and bottleneck insights reconciled with Application Tracking.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="p-5 space-y-6">
        {/* 1-8 Status KPI Grid */}
        <div aria-label="Candidate status summary metrics" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
                  {card.label}
                </span>
                <span
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: card.dotColor }}
                />
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-1">
                <span
                  className={`font-display text-xl font-bold tabular-nums ${card.accentText}`}
                >
                  {card.count}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {card.share.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 truncate">{card.note}</div>
            </div>
          ))}
        </div>

        {/* Distribution Chart + Percentage Breakdown */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Chart */}
          <div className="xl:col-span-7 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
                  Recruitment-Status Distribution Chart
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Proportional pipeline share (6 stages = 100%) and active On Hold count
                </p>
              </div>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                Total: {totalApplications}
              </span>
            </div>

            {/* Proportional 100% Pipeline Bar */}
            <div>
              <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded overflow-hidden flex">
                {totalApplications > 0 ? (
                  APPLICATION_STATUSES.map((status) => {
                    const count = statusMetrics.counts[status];
                    if (count === 0) return null;
                    const widthPct = (count / totalApplications) * 100;
                    return (
                      <div
                        key={status}
                        title={`${status}: ${count} (${widthPct.toFixed(1)}%)`}
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: PIPELINE_COLORS[status],
                        }}
                        className="h-full transition-all duration-200"
                      />
                    );
                  })
                ) : (
                  <div className="w-full h-full bg-slate-100 dark:bg-slate-800" />
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                {distributionRows.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-xs inline-block"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Detailed Horizontal Bar Chart */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              {distributionRows.map((row) => {
                const widthPct = (row.count / maxChartCount) * 100;
                return (
                  <div
                    key={row.key}
                    className={`grid grid-cols-12 gap-2 items-center ${
                      row.isSubsetFlag ? 'pt-2.5 mt-1 border-t border-dashed border-slate-200 dark:border-slate-700' : ''
                    }`}
                  >
                    <div className="col-span-4 sm:col-span-3 flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: row.color }}
                      />
                      <span className="truncate">
                        {row.label}
                        {row.isSubsetFlag ? '*' : ''}
                      </span>
                    </div>
                    <div className="col-span-5 sm:col-span-6">
                      <div className="h-5 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                        <div
                          className="h-full rounded transition-all duration-200"
                          style={{
                            width: `${row.count > 0 ? Math.max(widthPct, 3) : 0}%`,
                            backgroundColor: row.color,
                          }}
                        />
                      </div>
                    </div>
                    <div className="col-span-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-[#101828] dark:text-white">{row.count}</span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">({row.share.toFixed(1)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Percentage Breakdown Table */}
          <div className="xl:col-span-5 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
                Status Percentage Breakdown
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-4">Status</th>
                    <th className="py-2 px-3 text-right">Count</th>
                    <th className="py-2 px-4 text-right">% of Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {distributionRows.map((row) => (
                    <tr
                      key={row.key}
                      className={
                        row.isSubsetFlag
                          ? 'bg-amber-50/40 dark:bg-amber-950/30 hover:bg-amber-50/70 dark:hover:bg-amber-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }
                    >
                      <td className="py-2 px-4 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: row.color }}
                        />
                        <span>
                          {row.label}
                          {row.isSubsetFlag ? ' (Screening Hold)*' : ''}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-[#101828] dark:text-white tabular-nums">
                        {row.count}
                      </td>
                      <td className="py-2 px-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                        {row.share.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#101828] dark:text-white">
                    <td className="py-2.5 px-4">Total Applications (6 Stages)</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#2563EB] dark:text-blue-400 tabular-nums">
                      {totalApplications}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {totalApplications > 0 ? '100.0%' : '0.0%'}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="px-4 py-2.5 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              * <span className="font-medium text-slate-700 dark:text-slate-200">On Hold</span> tracks active applications flagged with Screening Decision &ldquo;On Hold&rdquo; (currently within the Screening stage in Application Tracking).
            </div>
          </div>
        </div>

        {/* Job-Position-Wise Candidate Status Summary */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
                Job-Position-Wise Candidate Status Summary
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pipeline stage distribution and vacancy fill progress per requisition
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {jobs.length} Requisitions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Job Position</th>
                  <th className="py-2.5 px-2.5 text-right">Openings</th>
                  <th className="py-2.5 px-2.5 text-right">Applied</th>
                  <th className="py-2.5 px-2.5 text-right">Screening</th>
                  <th className="py-2.5 px-2.5 text-right">Shortlisted</th>
                  <th className="py-2.5 px-2.5 text-right">Interview</th>
                  <th className="py-2.5 px-2.5 text-right">Selected</th>
                  <th className="py-2.5 px-2.5 text-right">Rejected</th>
                  <th className="py-2.5 px-2.5 text-right text-[#D97706] dark:text-amber-400">On Hold*</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                  <th className="py-2.5 px-4 text-right">Fill Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {jobSummaryRows.map((row) => (
                  <tr key={row.job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-2.5 px-4">
                      <div className="font-medium text-[#101828] dark:text-white">{row.job.title}</div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {row.job.id} · {row.job.department}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.job.openings}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.byStatus.Applied}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.byStatus.Screening}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.byStatus.Shortlisted}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {row.byStatus.Interview}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                      {row.byStatus.Selected}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[#E11D48] dark:text-rose-400">
                      {row.byStatus.Rejected}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-[#D97706] dark:text-amber-400">
                      {row.onHold}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#101828] dark:text-white tabular-nums">
                      {row.total}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                          <div
                            className="h-full bg-[#059669] rounded transition-all duration-200"
                            style={{ width: `${row.fillPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 tabular-nums">
                          {row.byStatus.Selected}/{row.job.openings}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#101828] dark:text-white">
                  <td className="py-2.5 px-4">All Requisitions Total</td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                    {insights.totalOpenings}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                    {statusMetrics.counts.Applied}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                    {statusMetrics.counts.Screening}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                    {statusMetrics.counts.Shortlisted}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                    {statusMetrics.counts.Interview}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-[#059669] dark:text-emerald-400 tabular-nums">
                    {statusMetrics.counts.Selected}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-[#E11D48] dark:text-rose-400 tabular-nums">
                    {statusMetrics.counts.Rejected}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono text-[#D97706] dark:text-amber-400 tabular-nums">
                    {statusMetrics.onHoldCount}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[#2563EB] dark:text-blue-400 tabular-nums">
                    {totalApplications}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[#059669] dark:text-emerald-400 tabular-nums">
                    {insights.fillRate.toFixed(0)}%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Date-Wise Recruitment Pipeline Summary */}
        {hasAvailableDates && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
                    Date-Wise Recruitment Pipeline Summary
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Daily cohort distribution grouped by{' '}
                    {dateMode === 'appliedAt' ? 'Application Submission Date' : 'Last Status Update Date'}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center p-0.5 bg-slate-200/70 dark:bg-slate-900 rounded-md self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setDateMode('appliedAt')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                    dateMode === 'appliedAt'
                      ? 'bg-white dark:bg-slate-800 text-[#2563EB] dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Applied Date
                </button>
                <button
                  type="button"
                  onClick={() => setDateMode('updatedAt')}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                    dateMode === 'updatedAt'
                      ? 'bg-white dark:bg-slate-800 text-[#2563EB] dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Last Updated Date
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-4">Date</th>
                    <th className="py-2 px-2.5 text-right">Applied</th>
                    <th className="py-2 px-2.5 text-right">Screening</th>
                    <th className="py-2 px-2.5 text-right">Shortlisted</th>
                    <th className="py-2 px-2.5 text-right">Interview</th>
                    <th className="py-2 px-2.5 text-right">Selected</th>
                    <th className="py-2 px-2.5 text-right">Rejected</th>
                    <th className="py-2 px-2.5 text-right text-[#D97706] dark:text-amber-400">On Hold*</th>
                    <th className="py-2 px-3 text-right">Total</th>
                    <th className="py-2 px-4 w-32">Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {dateSummaryRows.map((d) => {
                    const barPct = (d.total / maxDateTotal) * 100;
                    return (
                      <tr key={d.date} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                        <td className="py-2 px-4 font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap tabular-nums">
                          {d.date}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {d.byStatus.Applied}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {d.byStatus.Screening}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {d.byStatus.Shortlisted}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {d.byStatus.Interview}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                          {d.byStatus.Selected}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono text-[#E11D48] dark:text-rose-400 tabular-nums">
                          {d.byStatus.Rejected}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono text-[#D97706] dark:text-amber-400 tabular-nums">
                          {d.onHold}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-semibold text-[#101828] dark:text-white tabular-nums">
                          {d.total}
                        </td>
                        <td className="py-2 px-4">
                          <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                            <div
                              className="h-full bg-[#2563EB] rounded transition-all duration-200"
                              style={{ width: `${Math.max(barPct, 8)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#101828] dark:text-white">
                    <td className="py-2.5 px-4">
                      Total ({dateSummaryRows.length} Active Dates)
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {statusMetrics.counts.Applied}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {statusMetrics.counts.Screening}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {statusMetrics.counts.Shortlisted}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono tabular-nums">
                      {statusMetrics.counts.Interview}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-[#059669] dark:text-emerald-400 tabular-nums">
                      {statusMetrics.counts.Selected}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-[#E11D48] dark:text-rose-400 tabular-nums">
                      {statusMetrics.counts.Rejected}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-[#D97706] dark:text-amber-400 tabular-nums">
                      {statusMetrics.onHoldCount}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#2563EB] dark:text-blue-400 tabular-nums">
                      {totalApplications}
                    </td>
                    <td className="py-2.5 px-4" />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* Managerial Insights Section */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
              Managerial Insights: Bottlenecks &amp; Hiring Progress
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Dynamically derived from live session records
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#059669] dark:text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>Hiring Progress &amp; Fill Rate</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-[#101828] dark:text-white tabular-nums">
                  {statusMetrics.counts.Selected} of {insights.totalOpenings}
                </span>{' '}
                total openings are filled ({insights.fillRate.toFixed(1)}% fulfillment).{' '}
                {insights.openReqsCount > 0
                  ? `${insights.openReqsCount} requisition(s) still have unfilled seats${
                      insights.zeroSelectedNames.length > 0
                        ? `, with zero selections yet in ${insights.zeroSelectedNames.join(', ')}.`
                        : '.'
                    }`
                  : 'All open requisition seats currently have selected candidates.'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#2563EB] dark:text-blue-400">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Pipeline Bottleneck Concentration</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-[#101828] dark:text-white tabular-nums">
                  {insights.activeCount} applications ({insights.activeShare.toFixed(1)}%)
                </span>{' '}
                remain in active pre-offer stages.{' '}
                {insights.topBottleneck.count > 0
                  ? `The largest active queue is "${insights.topBottleneck.stage}" (${insights.topBottleneck.count} candidates), indicating a scheduling or evaluation handoff bottleneck prior to final selection.`
                  : 'No active pre-offer backlog currently remains in the pipeline.'}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[#D97706] dark:text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>On Hold &amp; Attrition Balance</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-[#101828] dark:text-white tabular-nums">
                  {insights.onHoldCount} application(s) ({insights.onHoldShare.toFixed(1)}%)
                </span>{' '}
                are placed On Hold during screening
                {insights.holdReqs.length > 0
                  ? ` (${insights.holdReqs.join(', ')})`
                  : ''}
                . Overall conversion stands at{' '}
                <span className="font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                  {insights.selectedShare.toFixed(1)}% Selected
                </span>{' '}
                versus{' '}
                <span className="font-semibold text-[#E11D48] dark:text-rose-400 tabular-nums">
                  {insights.rejectedShare.toFixed(1)}% Rejected
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
