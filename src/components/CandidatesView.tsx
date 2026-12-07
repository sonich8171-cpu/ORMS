import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Send, X } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { Candidate } from '../types/recruitment';
import { ApplicationStatusTag, DemoDataMarker } from './StatusBadge';

interface CandidatesViewProps {
  createSignal: number;
  onConsumedCreateSignal: () => void;
}

interface CandidateFormState {
  id: string;
  name: string;
  email: string;
  qualification: string;
  experienceYears: string;
  experienceSummary: string;
  skillsText: string;
  appliedPosition: string;
}

export const CandidatesView: React.FC<CandidatesViewProps> = ({
  createSignal,
  onConsumedCreateSignal,
}) => {
  const {
    jobs,
    candidates,
    applications,
    addCandidate,
    updateCandidate,
    submitApplication,
    nextCandidateId,
    setActiveTab,
    setFocusedApplicationId,
  } = useRecruitment();

  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingCandidateId, setEditingCandidateId] = useState<string | null>(null);
  const [viewingCandidate, setViewingCandidate] = useState<Candidate | null>(null);

  const [formState, setFormState] = useState<CandidateFormState>({
    id: nextCandidateId,
    name: '',
    email: '',
    qualification: '',
    experienceYears: '2',
    experienceSummary: '',
    skillsText: '',
    appliedPosition: jobs[0]?.title ?? '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  useEffect(() => {
    if (createSignal > 0) {
      openCreateModal();
      onConsumedCreateSignal();
    }
  }, [createSignal]);

  const positions = useMemo(() => {
    const set = new Set<string>([
      ...jobs.map((j) => j.title),
      ...candidates.map((c) => c.appliedPosition),
    ]);
    return ['All', ...Array.from(set)];
  }, [jobs, candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((cand) => {
      const matchesPos = positionFilter === 'All' || cand.appliedPosition === positionFilter;
      const matchesSearch =
        !q ||
        cand.id.toLowerCase().includes(q) ||
        cand.name.toLowerCase().includes(q) ||
        cand.email.toLowerCase().includes(q) ||
        cand.qualification.toLowerCase().includes(q) ||
        cand.appliedPosition.toLowerCase().includes(q) ||
        cand.skills.some((s) => s.toLowerCase().includes(q));
      return matchesPos && matchesSearch;
    });
  }, [candidates, positionFilter, searchQuery]);

  const openCreateModal = () => {
    setFormState({
      id: nextCandidateId,
      name: '',
      email: '',
      qualification: '',
      experienceYears: '2',
      experienceSummary: '',
      skillsText: '',
      appliedPosition: jobs[0]?.title ?? '',
    });
    setFormError(null);
    setEditingCandidateId(null);
    setModalMode('create');
  };

  const openEditModal = (cand: Candidate) => {
    setFormState({
      id: cand.id,
      name: cand.name,
      email: cand.email,
      qualification: cand.qualification,
      experienceYears: String(cand.experienceYears),
      experienceSummary: cand.experienceSummary,
      skillsText: cand.skills.join(', '),
      appliedPosition: cand.appliedPosition,
    });
    setFormError(null);
    setEditingCandidateId(cand.id);
    setModalMode('edit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expNum = Number(formState.experienceYears);
    if (!Number.isFinite(expNum) || expNum < 0) {
      setFormError('Experience years must be 0 or greater.');
      return;
    }

    const skills = formState.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (modalMode === 'create') {
      const res = addCandidate({
        id: formState.id,
        name: formState.name,
        email: formState.email,
        qualification: formState.qualification,
        experienceYears: expNum,
        experienceSummary: formState.experienceSummary,
        skills,
        appliedPosition: formState.appliedPosition,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to add candidate.');
        return;
      }
      const createdId = res.createdId!;
      setModalMode(null);
      setFeedbackBanner({
        type: 'success',
        message: `Candidate ${createdId} (${formState.name.trim()}) saved. Next step: submit their application to start screening.`,
        actionLabel: 'Go to Application Tracking',
        onAction: () => setActiveTab('applications'),
      });
    } else if (modalMode === 'edit' && editingCandidateId) {
      const res = updateCandidate(editingCandidateId, {
        name: formState.name,
        email: formState.email,
        qualification: formState.qualification,
        experienceYears: expNum,
        experienceSummary: formState.experienceSummary,
        skills,
        appliedPosition: formState.appliedPosition,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update candidate.');
        return;
      }
      setModalMode(null);
      setFeedbackBanner({
        type: 'success',
        message: `Candidate ${editingCandidateId} updated.`,
      });
    }
  };

  const handleQuickSubmitApplication = (cand: Candidate) => {
    const matchedJob = jobs.find(
      (j) => j.title.toLowerCase() === cand.appliedPosition.toLowerCase()
    );
    if (!matchedJob) {
      setFeedbackBanner({
        type: 'error',
        message: `No active requisition matches "${cand.appliedPosition}". Submit manually in Application Tracking.`,
        actionLabel: 'Open Application Tracking',
        onAction: () => setActiveTab('applications'),
      });
      return;
    }

    const res = submitApplication(cand.id, matchedJob.id);
    if (!res.ok) {
      setFeedbackBanner({
        type: 'error',
        message: res.error ?? 'Could not submit application.',
      });
      return;
    }
    setFeedbackBanner({
      type: 'success',
      message: `Application ${res.createdId} submitted for ${cand.name} (${matchedJob.title}).`,
      actionLabel: 'Screen Candidate',
      onAction: () => {
        setFocusedApplicationId(res.createdId!);
        setActiveTab('screening');
      },
    });
  };

  return (
    <div className="space-y-5">
      {feedbackBanner && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-lg border text-sm ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{feedbackBanner.message}</span>
          <div className="flex items-center gap-3">
            {feedbackBanner.actionLabel && feedbackBanner.onAction && (
              <button
                type="button"
                onClick={feedbackBanner.onAction}
                className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                {feedbackBanner.actionLabel}
              </button>
            )}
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
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Candidate ID, name, email, qualification, or skill..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <select
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            aria-label="Filter by applied position"
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {positions.map((pos) => (
              <option key={pos} value={pos}>
                {pos === 'All' ? 'All Applied Positions' : pos}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filteredCandidates.length} of {candidates.length} candidates
          </span>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Candidate
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        {filteredCandidates.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#101828] dark:text-white">No candidates match your search</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Try another keyword or register a new candidate profile.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPositionFilter('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 rounded-lg hover:bg-blue-100"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Candidate ID</th>
                  <th className="py-3 px-4">Name &amp; Email</th>
                  <th className="py-3 px-4">Qualification &amp; Experience</th>
                  <th className="py-3 px-4">Skills</th>
                  <th className="py-3 px-4">Applied Position</th>
                  <th className="py-3 px-4">Pipeline Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredCandidates.map((cand) => {
                  const candApps = applications.filter((a) => a.candidateId === cand.id);
                  const latestApp = candApps[0];
                  const matchedJob = jobs.find(
                    (j) => j.title.toLowerCase() === cand.appliedPosition.toLowerCase()
                  );
                  const hasAppliedToTarget =
                    matchedJob && candApps.some((a) => a.jobId === matchedJob.id);

                  return (
                    <tr key={cand.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap align-top">
                        <div>{cand.id}</div>
                        <div className="mt-1">
                          <DemoDataMarker isDemo={cand.isDemo} />
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="font-semibold text-[#101828] dark:text-white">{cand.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{cand.email}</div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{cand.qualification}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                          {cand.experienceYears} yrs · {cand.experienceSummary}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-xs">
                        <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {cand.skills.join(' · ')}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-slate-800 dark:text-slate-200 align-top">
                        {cand.appliedPosition}
                      </td>
                      <td className="py-3 px-4 align-top">
                        {latestApp ? (
                          <div className="space-y-1">
                            <ApplicationStatusTag status={latestApp.status} />
                            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{latestApp.id}</div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-500 dark:text-slate-400">Not submitted</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {!hasAppliedToTarget && matchedJob && (
                            <button
                              type="button"
                              onClick={() => handleQuickSubmitApplication(cand)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#2563EB] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded mr-1"
                              title="Submit Application"
                            >
                              <Send className="w-3 h-3" />
                              Submit App
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setViewingCandidate(cand)}
                            className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded"
                            title="View Candidate Profile"
                            aria-label={`View ${cand.name}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(cand)}
                            className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded"
                            title="Edit Candidate"
                            aria-label={`Edit ${cand.name}`}
                          >
                            <Pencil className="w-4 h-4" />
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

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="candidate-modal-title"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 id="candidate-modal-title" className="font-display font-semibold text-base text-[#101828] dark:text-white">
                {modalMode === 'create'
                  ? 'Add Candidate Record'
                  : `Edit Candidate (${editingCandidateId})`}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Candidate ID <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.id}
                    disabled={modalMode === 'edit'}
                    onChange={(e) => setFormState({ ...formState, id: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Experience (Years) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    value={formState.experienceYears}
                    onChange={(e) => setFormState({ ...formState, experienceYears: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="e.g., Riya Deshpande"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Email Address (Unique) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="name@oranedemo.example"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Highest Qualification <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.qualification}
                    onChange={(e) => setFormState({ ...formState, qualification: e.target.value })}
                    placeholder="e.g., B.Tech Computer Science"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Applied Position <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={formState.appliedPosition}
                    onChange={(e) => setFormState({ ...formState, appliedPosition: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  >
                    {jobs.map((job) => (
                      <option key={job.id} value={job.title}>
                        {job.title} ({job.id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Experience Summary
                </label>
                <input
                  type="text"
                  value={formState.experienceSummary}
                  onChange={(e) => setFormState({ ...formState, experienceSummary: e.target.value })}
                  placeholder="e.g., 4 yrs building enterprise TypeScript applications"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Skills (Comma-separated) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={formState.skillsText}
                  onChange={(e) => setFormState({ ...formState, skillsText: e.target.value })}
                  placeholder="e.g., React, TypeScript, SQL, Stakeholder Mgmt"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
                >
                  {modalMode === 'create' ? 'Save Candidate' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                    {viewingCandidate.id}
                  </span>
                  <DemoDataMarker isDemo={viewingCandidate.isDemo} />
                </div>
                <h2 className="font-display font-semibold text-lg text-[#101828] dark:text-white mt-0.5">
                  {viewingCandidate.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingCandidate(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded"
                aria-label="Close profile dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Email</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5">{viewingCandidate.email}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Applied Position</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5">
                    {viewingCandidate.appliedPosition}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Qualification</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5">
                    {viewingCandidate.qualification}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Experience</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5 tabular-nums">
                    {viewingCandidate.experienceYears} years — {viewingCandidate.experienceSummary}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Core Skills</div>
                <div className="text-sm text-slate-800 dark:text-slate-200">{viewingCandidate.skills.join(' · ')}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Linked Applications</div>
                {applications.filter((a) => a.candidateId === viewingCandidate.id).length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                    No applications submitted yet for this candidate.
                  </p>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                    {applications
                      .filter((a) => a.candidateId === viewingCandidate.id)
                      .map((app) => {
                        const job = jobs.find((j) => j.id === app.jobId);
                        return (
                          <div
                            key={app.id}
                            className="px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="font-medium text-[#101828] dark:text-white">
                                {job?.title ?? app.jobId}
                              </div>
                              <div className="font-mono text-slate-500 dark:text-slate-400">{app.id}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <ApplicationStatusTag status={app.status} />
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingCandidate(null);
                                  setFocusedApplicationId(app.id);
                                  setActiveTab('screening');
                                }}
                                className="text-[#2563EB] dark:text-blue-400 font-medium hover:underline"
                              >
                                Review
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = viewingCandidate;
                  setViewingCandidate(null);
                  openEditModal(target);
                }}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => setViewingCandidate(null)}
                className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
