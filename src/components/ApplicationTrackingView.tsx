import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardPlus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { APPLICATION_STATUSES, Application, ApplicationStatus } from '../types/recruitment';
import { ApplicationStatusTag, DemoDataMarker, ScreeningDecisionTag } from './StatusBadge';

interface ApplicationTrackingViewProps {
  createSignal: number;
  onConsumedCreateSignal: () => void;
}

export const ApplicationTrackingView: React.FC<ApplicationTrackingViewProps> = ({
  createSignal,
  onConsumedCreateSignal,
}) => {
  const {
    jobs,
    candidates,
    applications,
    submitApplication,
    updateApplicationStatus,
    setActiveTab,
    setFocusedApplicationId,
    nextApplicationId,
  } = useRecruitment();

  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [jobFilter, setJobFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [detailApp, setDetailApp] = useState<Application | null>(null);
  const [detailStatus, setDetailStatus] = useState<ApplicationStatus>('Applied');
  const [detailNotes, setDetailNotes] = useState('');

  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    if (createSignal > 0) {
      openSubmitModal();
      onConsumedCreateSignal();
    }
  }, [createSignal]);

  const unsubmittedCandidates = useMemo(() => {
    return candidates.filter((c) => !applications.some((a) => a.candidateId === c.id));
  }, [candidates, applications]);

  const openSubmitModal = () => {
    const defaultCand = unsubmittedCandidates[0] ?? candidates[0];
    const matchedJob = defaultCand
      ? jobs.find((j) => j.title.toLowerCase() === defaultCand.appliedPosition.toLowerCase()) ??
        jobs[0]
      : jobs[0];

    setSelectedCandidateId(defaultCand?.id ?? '');
    setSelectedJobId(matchedJob?.id ?? '');
    setInitialNotes('');
    setSubmitError(null);
    setShowSubmitModal(true);
  };

  const handleCandidateSelectInModal = (candId: string) => {
    setSelectedCandidateId(candId);
    const cand = candidates.find((c) => c.id === candId);
    if (cand) {
      const matched = jobs.find(
        (j) => j.title.toLowerCase() === cand.appliedPosition.toLowerCase()
      );
      if (matched) setSelectedJobId(matched.id);
    }
  };

  const handleCreateApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitApplication(selectedCandidateId, selectedJobId, initialNotes);
    if (!res.ok) {
      setSubmitError(res.error ?? 'Unable to submit application.');
      return;
    }
    setShowSubmitModal(false);
    setFeedbackBanner(
      `Application ${res.createdId} submitted with status "Applied". Ready for Candidate Screening.`
    );
  };

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { All: applications.length };
    for (const s of APPLICATION_STATUSES) {
      map[s] = applications.filter((a) => a.status === s).length;
    }
    return map;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const cand = candidates.find((c) => c.id === app.candidateId);
      const job = jobs.find((j) => j.id === app.jobId);
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const matchesJob = jobFilter === 'All' || app.jobId === jobFilter;
      const matchesSearch =
        !q ||
        app.id.toLowerCase().includes(q) ||
        (cand?.name.toLowerCase().includes(q) ?? false) ||
        (cand?.email.toLowerCase().includes(q) ?? false) ||
        (job?.title.toLowerCase().includes(q) ?? false) ||
        app.jobId.toLowerCase().includes(q);
      return matchesStatus && matchesJob && matchesSearch;
    });
  }, [applications, candidates, jobs, statusFilter, jobFilter, searchQuery]);

  const openDetailModal = (app: Application) => {
    setDetailApp(app);
    setDetailStatus(app.status);
    setDetailNotes(app.interviewNotes);
  };

  const handleSaveDetail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailApp) return;
    updateApplicationStatus(detailApp.id, detailStatus, detailNotes);
    setFeedbackBanner(`Updated ${detailApp.id} to status "${detailStatus}".`);
    setDetailApp(null);
  };

  return (
    <div className="space-y-5">
      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 px-4 py-3 rounded-lg border bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200 text-sm"
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
            {(['All', ...APPLICATION_STATUSES] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {status} ({statusCounts[status] ?? 0})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openSubmitModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <ClipboardPlus className="w-3.5 h-3.5" />
            Submit Application
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Application ID, candidate name, email, or job..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            aria-label="Filter by job position"
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="All">All Job Requisitions</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.id} — {job.title}
              </option>
            ))}
          </select>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums sm:ml-auto">
            Showing {filteredApplications.length} applications
          </span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        {filteredApplications.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#101828] dark:text-white">No applications in this view</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Submit a new application or clear the active status/job filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setJobFilter('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 rounded-lg hover:bg-blue-100"
            >
              Show All Applications
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">App ID</th>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4">Job Requisition</th>
                  <th className="py-3 px-4">Screening</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4">Update Stage</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredApplications.map((app) => {
                  const cand = candidates.find((c) => c.id === app.candidateId);
                  const job = jobs.find((j) => j.id === app.jobId);
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap align-top">
                        <div>{app.id}</div>
                        <div className="mt-1">
                          <DemoDataMarker isDemo={app.isDemo} />
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="font-semibold text-[#101828] dark:text-white">{cand?.name ?? app.candidateId}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {cand?.email} · {cand?.experienceYears} yrs
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="text-xs font-medium text-[#101828] dark:text-slate-100">{job?.title ?? app.jobId}</div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{app.jobId}</div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <ScreeningDecisionTag decision={app.screeningDecision} />
                      </td>
                      <td className="py-3 px-4 align-top">
                        <ApplicationStatusTag status={app.status} />
                        <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                          {app.updatedAt}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <select
                          value={app.status}
                          aria-label={`Change status for ${cand?.name ?? app.id}`}
                          onChange={(e) => {
                            const next = e.target.value as ApplicationStatus;
                            updateApplicationStatus(app.id, next);
                            setFeedbackBanner(
                              `Application ${app.id} (${cand?.name}) updated to "${next}".`
                            );
                          }}
                          className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        >
                          {APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setFocusedApplicationId(app.id);
                              setActiveTab('screening');
                            }}
                            className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline"
                          >
                            Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetailModal(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700"
                          >
                            <SlidersHorizontal className="w-3 h-3" />
                            Notes
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-app-title"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 id="submit-app-title" className="font-display font-semibold text-base text-[#101828] dark:text-white">
                Submit Application ({nextApplicationId})
              </h2>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateApplication} className="p-5 space-y-4">
              {submitError && (
                <div
                  role="alert"
                  className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg"
                >
                  {submitError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Select Candidate <span className="text-rose-600">*</span>
                </label>
                <select
                  value={selectedCandidateId}
                  onChange={(e) => handleCandidateSelectInModal(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                >
                  {candidates.map((cand) => {
                    const hasApp = applications.some((a) => a.candidateId === cand.id);
                    return (
                      <option key={cand.id} value={cand.id}>
                        {cand.id} — {cand.name} {!hasApp ? '(No active application)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Job Requisition <span className="text-rose-600">*</span>
                </label>
                <select
                  value={selectedJobId}
                  onChange={(e) => setSelectedJobId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                >
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.id} — {job.title} ({job.openings} openings)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Initial Application / Recruiter Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={initialNotes}
                  onChange={(e) => setInitialNotes(e.target.value)}
                  placeholder="Source channel, referral note, or initial recruiter remarks..."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-[#101828] dark:text-white">
                Update Application &amp; Interview Notes ({detailApp.id})
              </h2>
              <button
                type="button"
                onClick={() => setDetailApp(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDetail} className="p-5 space-y-4">
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                <div>
                  <span className="font-semibold text-[#101828] dark:text-white">Candidate:</span>{' '}
                  {candidates.find((c) => c.id === detailApp.candidateId)?.name}
                </div>
                <div className="mt-1">
                  <span className="font-semibold text-[#101828] dark:text-white">Job:</span>{' '}
                  {jobs.find((j) => j.id === detailApp.jobId)?.title} ({detailApp.jobId})
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Application Status
                </label>
                <select
                  value={detailStatus}
                  onChange={(e) => setDetailStatus(e.target.value as ApplicationStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Interview / Stage Notes
                </label>
                <textarea
                  rows={4}
                  value={detailNotes}
                  onChange={(e) => setDetailNotes(e.target.value)}
                  placeholder="Record interview panel feedback, scheduling details, or offer/rejection notes..."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDetailApp(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
                >
                  Save Stage Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
