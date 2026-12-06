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
          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-md border bg-emerald-50 border-emerald-200 text-emerald-900 text-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            <span>{feedbackBanner}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className="text-xs font-semibold text-[#0B57D0] hover:underline whitespace-nowrap"
            >
              Open Application Tracking
            </button>
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="p-1 rounded hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
          {(['All', ...SCREENING_DECISIONS] as const).map((dec) => {
            const active = decisionFilter === dec;
            return (
              <button
                key={dec}
                type="button"
                onClick={() => setDecisionFilter(dec)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active ? 'bg-white text-[#0B57D0] shadow-xs' : 'text-slate-600 hover:text-slate-900'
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
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B57D0]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Screening Queue ({filteredApplications.length})
            </h2>
            <span className="text-[11px] text-slate-500">Select candidate to evaluate</span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-900">No applications in queue</p>
              <p className="text-xs text-slate-500 mt-1">
                Adjust your screening decision filter or submit a new application.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 max-h-[640px] overflow-y-auto">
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
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                          <span>{cand?.name ?? app.candidateId}</span>
                          <DemoDataMarker isDemo={app.isDemo} />
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5">
                          {job?.title ?? app.jobId}
                        </div>
                      </div>
                      <ScreeningDecisionTag decision={app.screeningDecision} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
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

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          {!activeApp || !activeCandidate ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Select a candidate application from the queue to review qualifications and record a screening decision.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#0B57D0]">{activeApp.id}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      /
                    </span>
                    <span className="font-mono text-slate-500">{activeCandidate.id}</span>
                    <DemoDataMarker isDemo={activeApp.isDemo} />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 mt-1">
                    {activeCandidate.name}
                  </h2>
                  <div className="text-xs text-slate-500 mt-0.5">{activeCandidate.email}</div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ScreeningDecisionTag decision={activeApp.screeningDecision} />
                  <ApplicationStatusTag status={activeApp.status} />
                </div>
              </div>

              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50/40">
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Candidate Qualifications &amp; Profile
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <span className="text-slate-500 block">Highest Qualification</span>
                      <span className="font-medium text-slate-900">
                        {activeCandidate.qualification}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Experience</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {activeCandidate.experienceYears} years — {activeCandidate.experienceSummary}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Evaluated Skills</span>
                      <span className="font-medium text-slate-900 leading-relaxed">
                        {activeCandidate.skills.join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-700">
                    Target Requisition Criteria
                  </div>
                  {activeJob ? (
                    <div className="text-xs space-y-2">
                      <div>
                        <span className="text-slate-500 block">Position</span>
                        <span className="font-medium text-slate-900">
                          {activeJob.title} ({activeJob.id})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Department &amp; Location</span>
                        <span className="font-medium text-slate-900">
                          {activeJob.department} · {activeJob.location}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Role Requirements</span>
                        <p className="text-slate-700 leading-relaxed">{activeJob.description}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Requisition details unavailable.</p>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    HR Screening Decision &amp; Rationale
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select or revise the screening outcome below and provide a clear justification.
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-md"
                  >
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-2">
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
                          className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors text-center ${
                            selected
                              ? 'bg-[#EFF6FF] border-[#0B57D0] text-[#0B57D0]'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {dec}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Screening Reason / Evaluation Notes <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={draftReason}
                    onChange={(e) => setDraftReason(e.target.value)}
                    placeholder="Document qualification match, skill gaps, or rationale for changing decision..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B57D0]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSave()}
                      className="px-4 py-2 text-xs font-medium text-white bg-[#0B57D0] hover:bg-[#0947AD] rounded-md"
                    >
                      Save Decision
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('Shortlisted', 'Recommended')}
                      className="px-3.5 py-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md"
                    >
                      Recommend &amp; Shortlist
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('Rejected', 'Not Suitable')}
                      className="px-3.5 py-2 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-md"
                    >
                      Mark Not Suitable &amp; Reject
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('applications')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0B57D0] hover:underline"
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
