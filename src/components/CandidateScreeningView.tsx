import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, X } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import {
  ApplicationStatus,
  SCREENING_DECISIONS,
  ScreeningDecision,
} from '../types/recruitment';
import { ApplicationStatusTag, DemoDataMarker, ScreeningDecisionTag } from './StatusBadge';

export const CandidateScreeningView: React.FC = () => {
  const {
    jobs,
    candidates,
    applications,
    focusedApplicationId,
    setFocusedApplicationId,
    updateScreeningDecision,
    setActiveTab,
  } = useRecruitment();

  const [decisionFilter, setDecisionFilter] = useState<'All' | ScreeningDecision>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string>(
    () => focusedApplicationId ?? applications[0]?.id ?? ''
  );

  const [draftDecision, setDraftDecision] = useState<ScreeningDecision>('Pending');
  const [draftReason, setDraftReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    if (focusedApplicationId) {
      setSelectedAppId(focusedApplicationId);
      setFocusedApplicationId(null);
    }
  }, [focusedApplicationId, setFocusedApplicationId]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const cand = candidates.find((c) => c.id === app.candidateId);
      const job = jobs.find((j) => j.id === app.jobId);
      const matchesDecision =
        decisionFilter === 'All' || app.screeningDecision === decisionFilter;
      const matchesSearch =
        !q ||
        app.id.toLowerCase().includes(q) ||
        (cand?.name.toLowerCase().includes(q) ?? false) ||
        (cand?.qualification.toLowerCase().includes(q) ?? false) ||
        (cand?.skills.some((s) => s.toLowerCase().includes(q)) ?? false) ||
        (job?.title.toLowerCase().includes(q) ?? false);
      return matchesDecision && matchesSearch;
    });
  }, [applications, candidates, jobs, decisionFilter, searchQuery]);

  const activeApp = useMemo(
    () =>
      applications.find((a) => a.id === selectedAppId) ??
      filteredApplications[0] ??
      applications[0] ??
      null,
    [applications, filteredApplications, selectedAppId]
  );

  const activeCandidate = useMemo(
    () => (activeApp ? candidates.find((c) => c.id === activeApp.candidateId) ?? null : null),
    [activeApp, candidates]
  );

  const activeJob = useMemo(
    () => (activeApp ? jobs.find((j) => j.id === activeApp.jobId) ?? null : null),
    [activeApp, jobs]
  );

  useEffect(() => {
    if (activeApp) {
      setDraftDecision(activeApp.screeningDecision);
      setDraftReason(activeApp.screeningReason);
      setFormError(null);
    }
  }, [activeApp?.id, activeApp?.screeningDecision, activeApp?.screeningReason]);

  const decisionCounts = useMemo(() => {
    const map: Record<string, number> = { All: applications.length };
    for (const d of SCREENING_DECISIONS) {
      map[d] = applications.filter((a) => a.screeningDecision === d).length;
    }
    return map;
  }, [applications]);

  const handleSave = (nextStatus?: ApplicationStatus, overrideDecision?: ScreeningDecision) => {
    if (!activeApp) return;
    const finalDecision = overrideDecision ?? draftDecision;
    const targetStatus: ApplicationStatus | undefined =
      nextStatus ??
      (activeApp.status === 'Applied' && finalDecision !== 'Pending' ? 'Screening' : undefined);

    const res = updateScreeningDecision(activeApp.id, finalDecision, draftReason, targetStatus);
    if (!res.ok) {
      setFormError(res.error ?? 'Unable to save screening decision.');
      return;
    }
    setFormError(null);
    setDraftDecision(finalDecision);
    setFeedbackBanner(
      `Screening updated for ${activeCandidate?.name ?? activeApp.id}: Decision set to "${finalDecision}"${
        targetStatus ? ` and status updated to "${targetStatus}"` : ''
      }.`
    );
  };

  return (
    <div className="space-y-5">
      {feedbackBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-lg border bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200 text-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span>{feedbackBanner}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Open Application Tracking
            </button>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
          {(['All', ...SCREENING_DECISIONS] as const).map((dec) => {
            const active = decisionFilter === dec;
            return (
              <button
                key={dec}
                type="button"
                onClick={() => setDecisionFilter(dec)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {dec} ({decisionCounts[dec] ?? 0})
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter queue by candidate, skill, or job..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
              Screening Queue ({filteredApplications.length})
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Select candidate to evaluate</span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#101828] dark:text-white">No applications in queue</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Adjust your screening decision filter or submit a new application.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[640px] overflow-y-auto">
              {filteredApplications.map((app) => {
                const cand = candidates.find((c) => c.id === app.candidateId);
                const job = jobs.find((j) => j.id === app.jobId);
                const isSelected = activeApp?.id === app.id;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-[#101828] dark:text-white flex items-center gap-2">
                          <span>{cand?.name ?? app.candidateId}</span>
                          <DemoDataMarker isDemo={app.isDemo} />
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {job?.title ?? app.jobId}
                        </div>
                      </div>
                      <ScreeningDecisionTag decision={app.screeningDecision} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">
                        {cand?.experienceYears ?? 0} yrs · {cand?.qualification}
                      </span>
                      <ApplicationStatusTag status={app.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
          {!activeApp || !activeCandidate ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Select a candidate application from the queue to review qualifications and record a screening decision.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#2563EB] dark:text-blue-400">{activeApp.id}</span>
                    <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                      /
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">{activeCandidate.id}</span>
                    <DemoDataMarker isDemo={activeApp.isDemo} />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#101828] dark:text-white mt-1">
                    {activeCandidate.name}
                  </h2>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activeCandidate.email}</div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ScreeningDecisionTag decision={activeApp.screeningDecision} />
                  <ApplicationStatusTag status={activeApp.status} />
                </div>
              </div>

              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50/40 dark:bg-slate-800/30">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Candidate Qualifications &amp; Profile
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Highest Qualification</span>
                      <span className="font-medium text-[#101828] dark:text-white">
                        {activeCandidate.qualification}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Experience</span>
                      <span className="font-medium text-[#101828] dark:text-white tabular-nums">
                        {activeCandidate.experienceYears} years — {activeCandidate.experienceSummary}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">Evaluated Skills</span>
                      <span className="font-medium text-[#101828] dark:text-white leading-relaxed">
                        {activeCandidate.skills.join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Requisition Criteria
                  </div>
                  {activeJob ? (
                    <div className="text-xs space-y-2">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Position</span>
                        <span className="font-medium text-[#101828] dark:text-white">
                          {activeJob.title} ({activeJob.id})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Department &amp; Location</span>
                        <span className="font-medium text-[#101828] dark:text-white">
                          {activeJob.department} · {activeJob.location}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400 block">Role Requirements</span>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{activeJob.description}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">Requisition details unavailable.</p>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#101828] dark:text-white">
                    HR Screening Decision &amp; Rationale
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select or revise the screening outcome below and provide a clear justification.
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg"
                  >
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Screening Decision
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SCREENING_DECISIONS.map((dec) => {
                      const selected = draftDecision === dec;
                      return (
                        <button
                          key={dec}
                          type="button"
                          onClick={() => setDraftDecision(dec)}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors text-center ${
                            selected
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-[#2563EB] text-[#2563EB] dark:text-blue-300'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {dec}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Screening Reason / Evaluation Notes <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={draftReason}
                    onChange={(e) => setDraftReason(e.target.value)}
                    placeholder="Document qualification match, skill gaps, or rationale for changing decision..."
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
                    >
                      Save Decision
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('Shortlisted', 'Recommended')}
                      className="px-3.5 py-2 text-xs font-medium text-[#059669] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-lg"
                    >
                      Recommend &amp; Shortlist
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('Rejected', 'Not Suitable')}
                      className="px-3.5 py-2 text-xs font-medium text-[#E11D48] dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg"
                    >
                      Mark Not Suitable &amp; Reject
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('applications')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline"
                  >
                    <span>Interview &amp; Final Status</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
