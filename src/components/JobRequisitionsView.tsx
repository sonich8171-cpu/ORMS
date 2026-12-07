import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { JobRequisition } from '../types/recruitment';
import { ApplicationStatusTag, DemoDataMarker } from './StatusBadge';

interface JobRequisitionsViewProps {
  createSignal: number;
  onConsumedCreateSignal: () => void;
}

interface JobFormState {
  id: string;
  title: string;
  department: string;
  location: string;
  openings: string;
  description: string;
}

export const JobRequisitionsView: React.FC<JobRequisitionsViewProps> = ({
  createSignal,
  onConsumedCreateSignal,
}) => {
  const {
    jobs,
    candidates,
    applications,
    addJob,
    updateJob,
    deleteJob,
    nextJobId,
    focusedJobId,
    setFocusedJobId,
    setActiveTab,
    setFocusedApplicationId,
  } = useRecruitment();

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [viewingJob, setViewingJob] = useState<JobRequisition | null>(null);

  const [formState, setFormState] = useState<JobFormState>({
    id: nextJobId,
    title: '',
    department: '',
    location: '',
    openings: '1',
    description: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (createSignal > 0) {
      openCreateModal();
      onConsumedCreateSignal();
    }
  }, [createSignal]);

  useEffect(() => {
    if (focusedJobId) {
      const target = jobs.find((j) => j.id === focusedJobId);
      if (target) {
        setViewingJob(target);
      }
      setFocusedJobId(null);
    }
  }, [focusedJobId, jobs, setFocusedJobId]);

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.department)))],
    [jobs]
  );
  const locations = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.location)))],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesDept = departmentFilter === 'All' || job.department === departmentFilter;
      const matchesLoc = locationFilter === 'All' || job.location === locationFilter;
      const matchesSearch =
        !q ||
        job.id.toLowerCase().includes(q) ||
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q);
      return matchesDept && matchesLoc && matchesSearch;
    });
  }, [jobs, departmentFilter, locationFilter, searchQuery]);

  const openCreateModal = () => {
    setFormState({
      id: nextJobId,
      title: '',
      department: '',
      location: '',
      openings: '1',
      description: '',
    });
    setFormError(null);
    setEditingJobId(null);
    setModalMode('create');
  };

  const openEditModal = (job: JobRequisition) => {
    setFormState({
      id: job.id,
      title: job.title,
      department: job.department,
      location: job.location,
      openings: String(job.openings),
      description: job.description,
    });
    setFormError(null);
    setEditingJobId(job.id);
    setModalMode('edit');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const openingsNum = Number(formState.openings);
    if (!Number.isInteger(openingsNum) || openingsNum < 1) {
      setFormError('Openings must be a positive whole number.');
      return;
    }

    if (modalMode === 'create') {
      const res = addJob({
        id: formState.id,
        title: formState.title,
        department: formState.department,
        location: formState.location,
        openings: openingsNum,
        description: formState.description,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create job requisition.');
        return;
      }
      setFeedbackBanner({
        type: 'success',
        message: `Job Requisition ${res.createdId} (${formState.title.trim()}) created.`,
      });
    } else if (modalMode === 'edit' && editingJobId) {
      const res = updateJob(editingJobId, {
        title: formState.title,
        department: formState.department,
        location: formState.location,
        openings: openingsNum,
        description: formState.description,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update job requisition.');
        return;
      }
      setFeedbackBanner({
        type: 'success',
        message: `Job Requisition ${editingJobId} updated.`,
      });
    }
    setModalMode(null);
  };

  const handleDelete = (job: JobRequisition) => {
    const res = deleteJob(job.id);
    if (!res.ok) {
      setFeedbackBanner({ type: 'error', message: res.error ?? 'Cannot delete requisition.' });
      return;
    }
    setFeedbackBanner({ type: 'success', message: `Deleted job requisition ${job.id}.` });
  };

  const totalFilteredOpenings = filteredJobs.reduce((acc, j) => acc + j.openings, 0);

  return (
    <div className="space-y-5">
      {feedbackBanner && (
        <div
          role="status"
          className={`flex items-center justify-between gap-4 px-4 py-3 rounded-lg border text-sm ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{feedbackBanner.message}</span>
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

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Job ID, title, department, or location..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by location"
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Locations' : loc}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {filteredJobs.length} requisitions · {totalFilteredOpenings} openings
          </span>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Requisition
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
        {filteredJobs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#101828] dark:text-white">No job requisitions match your filters</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Clear your search criteria or create a new job requisition to begin recruiting.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDepartmentFilter('All');
                setLocationFilter('All');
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
                  <th className="py-3 px-4">Job ID</th>
                  <th className="py-3 px-4">Job Title &amp; Description</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-right">Openings</th>
                  <th className="py-3 px-4 text-right">Applications</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredJobs.map((job) => {
                  const jobApps = applications.filter((a) => a.jobId === job.id);
                  return (
                    <tr key={job.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap align-top">
                        <div>{job.id}</div>
                        <div className="mt-1">
                          <DemoDataMarker isDemo={job.isDemo} />
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-md">
                        <div className="font-semibold text-[#101828] dark:text-white">{job.title}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{job.description}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 text-xs align-top whitespace-nowrap">
                        {job.department}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 text-xs align-top whitespace-nowrap">
                        {job.location}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-[#101828] dark:text-white tabular-nums align-top">
                        {job.openings}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums align-top">
                        {jobApps.length}
                      </td>
                      <td className="py-3 px-4 text-right align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingJob(job)}
                            className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded"
                            title="View Requisition"
                            aria-label={`View ${job.title}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(job)}
                            className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded"
                            title="Edit Requisition"
                            aria-label={`Edit ${job.title}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(job)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-[#E11D48] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded"
                            title="Delete Requisition"
                            aria-label={`Delete ${job.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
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
            aria-labelledby="job-modal-title"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 id="job-modal-title" className="font-display font-semibold text-base text-[#101828] dark:text-white">
                {modalMode === 'create' ? 'Create Job Requisition' : `Edit Job Requisition (${editingJobId})`}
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

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Job ID <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.id}
                    disabled={modalMode === 'edit'}
                    onChange={(e) => setFormState({ ...formState, id: e.target.value })}
                    placeholder="REQ-1006"
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Openings <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={formState.openings}
                    onChange={(e) => setFormState({ ...formState, openings: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Job Title <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder="e.g., Product Operations Manager"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Department <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.department}
                    onChange={(e) => setFormState({ ...formState, department: e.target.value })}
                    placeholder="e.g., Enterprise Engineering"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Location <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.location}
                    onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                    placeholder="e.g., Bengaluru, IN (Hybrid)"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-[#101828] dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Job Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Outline key responsibilities, required skills, and role scope..."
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
                  {modalMode === 'create' ? 'Save Job Requisition' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#2563EB] dark:text-blue-400">{viewingJob.id}</span>
                  <DemoDataMarker isDemo={viewingJob.isDemo} />
                </div>
                <h2 className="font-display font-semibold text-lg text-[#101828] dark:text-white mt-0.5">
                  {viewingJob.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingJob(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded"
                aria-label="Close detail dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Department</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5">{viewingJob.department}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Location</div>
                  <div className="font-medium text-[#101828] dark:text-white mt-0.5">{viewingJob.location}</div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Openings</div>
                  <div className="font-mono font-semibold text-[#101828] dark:text-white mt-0.5 tabular-nums">
                    {viewingJob.openings}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Created</div>
                  <div className="font-mono text-[#101828] dark:text-white mt-0.5 tabular-nums">{viewingJob.createdAt}</div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Job Description</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{viewingJob.description}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Linked Applications ({applications.filter((a) => a.jobId === viewingJob.id).length})
                </h3>
                {applications.filter((a) => a.jobId === viewingJob.id).length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-3 border border-slate-200 dark:border-slate-700 rounded-lg px-3 bg-slate-50 dark:bg-slate-800/50">
                    No applications submitted to this requisition yet.
                  </p>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                    {applications
                      .filter((a) => a.jobId === viewingJob.id)
                      .map((app) => {
                        const cand = candidates.find((c) => c.id === app.candidateId);
                        return (
                          <div
                            key={app.id}
                            className="px-3 py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-medium text-[#101828] dark:text-white">{cand?.name ?? app.candidateId}</div>
                              <div className="text-slate-500 dark:text-slate-400">{cand?.email}</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <ApplicationStatusTag status={app.status} />
                              <button
                                type="button"
                                onClick={() => {
                                  setViewingJob(null);
                                  setFocusedApplicationId(app.id);
                                  setActiveTab('screening');
                                }}
                                className="text-[#2563EB] dark:text-blue-400 hover:underline font-medium"
                              >
                                Screen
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
                  const target = viewingJob;
                  setViewingJob(null);
                  openEditModal(target);
                }}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Edit Requisition
              </button>
              <button
                type="button"
                onClick={() => setViewingJob(null)}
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
