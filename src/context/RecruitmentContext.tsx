import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_APPLICATIONS,
  DEMO_CANDIDATES,
  DEMO_JOBS,
  generateNextId,
  getTodayISO,
  isValidEmail,
} from '../data/demoData';
import {
  Application,
  ApplicationStatus,
  Candidate,
  JobRequisition,
  NavigationTab,
  ScreeningDecision,
} from '../types/recruitment';

const SESSION_STORAGE_KEY = 'orane_rms_session_v1';

interface ActionResult {
  ok: boolean;
  error?: string;
  createdId?: string;
}

interface SessionPayload {
  jobs: JobRequisition[];
  candidates: Candidate[];
  applications: Application[];
}

interface RecruitmentContextValue {
  jobs: JobRequisition[];
  candidates: Candidate[];
  applications: Application[];
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  focusedApplicationId: string | null;
  setFocusedApplicationId: (id: string | null) => void;
  focusedJobId: string | null;
  setFocusedJobId: (id: string | null) => void;
  addJob: (input: Omit<JobRequisition, 'createdAt' | 'isDemo'>) => ActionResult;
  updateJob: (id: string, updates: Omit<JobRequisition, 'id' | 'createdAt' | 'isDemo'>) => ActionResult;
  deleteJob: (id: string) => ActionResult;
  addCandidate: (input: Omit<Candidate, 'createdAt' | 'isDemo'>) => ActionResult;
  updateCandidate: (id: string, updates: Omit<Candidate, 'id' | 'createdAt' | 'isDemo'>) => ActionResult;
  submitApplication: (candidateId: string, jobId: string, initialNotes?: string) => ActionResult;
  updateApplicationStatus: (applicationId: string, status: ApplicationStatus, interviewNotes?: string) => ActionResult;
  updateScreeningDecision: (
    applicationId: string,
    decision: ScreeningDecision,
    reason: string,
    nextStatus?: ApplicationStatus
  ) => ActionResult;
  resetDemoData: () => void;
  nextJobId: string;
  nextCandidateId: string;
  nextApplicationId: string;
}

const RecruitmentContext = createContext<RecruitmentContextValue | undefined>(undefined);

function loadInitialSession(): SessionPayload {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SessionPayload>;
      if (
        Array.isArray(parsed.jobs) &&
        Array.isArray(parsed.candidates) &&
        Array.isArray(parsed.applications)
      ) {
        return {
          jobs: parsed.jobs,
          candidates: parsed.candidates,
          applications: parsed.applications,
        };
      }
    }
  } catch {
    // Fallback cleanly to default synthetic data
  }
  return {
    jobs: DEMO_JOBS,
    candidates: DEMO_CANDIDATES,
    applications: DEMO_APPLICATIONS,
  };
}

export const RecruitmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadInitialSession(), []);
  const [jobs, setJobs] = useState<JobRequisition[]>(initial.jobs);
  const [candidates, setCandidates] = useState<Candidate[]>(initial.candidates);
  const [applications, setApplications] = useState<Application[]>(initial.applications);
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [focusedApplicationId, setFocusedApplicationId] = useState<string | null>(null);
  const [focusedJobId, setFocusedJobId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: SessionPayload = { jobs, candidates, applications };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [jobs, candidates, applications]);

  const nextJobId = useMemo(
    () => generateNextId('REQ', jobs.map((j) => j.id), 1001),
    [jobs]
  );

  const nextCandidateId = useMemo(
    () => generateNextId('CAN', candidates.map((c) => c.id), 2001),
    [candidates]
  );

  const nextApplicationId = useMemo(
    () => generateNextId('APP', applications.map((a) => a.id), 3001),
    [applications]
  );

  const addJob = (input: Omit<JobRequisition, 'createdAt' | 'isDemo'>): ActionResult => {
    const id = input.id.trim().toUpperCase();
    const title = input.title.trim();
    const department = input.department.trim();
    const location = input.location.trim();
    const description = input.description.trim();

    if (!id || !title || !department || !location || !description) {
      return { ok: false, error: 'All requisition fields are required.' };
    }
    if (!Number.isFinite(input.openings) || input.openings < 1 || input.openings > 500) {
      return { ok: false, error: 'Openings must be a whole number between 1 and 500.' };
    }
    if (jobs.some((j) => j.id.toLowerCase() === id.toLowerCase())) {
      return { ok: false, error: `Job ID "${id}" already exists.` };
    }

    const newJob: JobRequisition = {
      id,
      title,
      department,
      location,
      openings: Math.floor(input.openings),
      description,
      createdAt: getTodayISO(),
      isDemo: false,
    };
    setJobs((prev) => [newJob, ...prev]);
    return { ok: true, createdId: id };
  };

  const updateJob = (
    id: string,
    updates: Omit<JobRequisition, 'id' | 'createdAt' | 'isDemo'>
  ): ActionResult => {
    const title = updates.title.trim();
    const department = updates.department.trim();
    const location = updates.location.trim();
    const description = updates.description.trim();

    if (!title || !department || !location || !description) {
      return { ok: false, error: 'All requisition fields are required.' };
    }
    if (!Number.isFinite(updates.openings) || updates.openings < 1 || updates.openings > 500) {
      return { ok: false, error: 'Openings must be a whole number between 1 and 500.' };
    }

    const existing = jobs.find((j) => j.id === id);
    if (!existing) {
      return { ok: false, error: 'Requisition not found.' };
    }

    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? {
              ...j,
              title,
              department,
              location,
              openings: Math.floor(updates.openings),
              description,
            }
          : j
      )
    );

    if (existing.title !== title) {
      setCandidates((prev) =>
        prev.map((c) => (c.appliedPosition === existing.title ? { ...c, appliedPosition: title } : c))
      );
    }
    return { ok: true };
  };

  const deleteJob = (id: string): ActionResult => {
    const linkedApps = applications.filter((a) => a.jobId === id);
    if (linkedApps.length > 0) {
      return {
        ok: false,
        error: `Cannot delete ${id} because ${linkedApps.length} application(s) are linked to this requisition.`,
      };
    }
    setJobs((prev) => prev.filter((j) => j.id !== id));
    return { ok: true };
  };

  const addCandidate = (input: Omit<Candidate, 'createdAt' | 'isDemo'>): ActionResult => {
    const id = input.id.trim().toUpperCase();
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const qualification = input.qualification.trim();
    const experienceSummary = input.experienceSummary.trim();
    const appliedPosition = input.appliedPosition.trim();
    const skills = input.skills.map((s) => s.trim()).filter(Boolean);

    if (!id || !name || !email || !qualification || !appliedPosition) {
      return { ok: false, error: 'Candidate ID, name, email, qualification, and applied position are required.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid email address (e.g., name@domain.com).' };
    }
    if (candidates.some((c) => c.id.toLowerCase() === id.toLowerCase())) {
      return { ok: false, error: `Candidate ID "${id}" already exists.` };
    }
    if (candidates.some((c) => c.email.toLowerCase() === email)) {
      return {
        ok: false,
        error: `Duplicate email prevented: "${email}" is already registered to another candidate.`,
      };
    }
    if (!Number.isFinite(input.experienceYears) || input.experienceYears < 0 || input.experienceYears > 60) {
      return { ok: false, error: 'Experience years must be between 0 and 60.' };
    }
    if (skills.length === 0) {
      return { ok: false, error: 'Enter at least one skill.' };
    }

    const newCandidate: Candidate = {
      id,
      name,
      email,
      qualification,
      experienceYears: Number(input.experienceYears),
      experienceSummary: experienceSummary || `${input.experienceYears} yrs professional experience`,
      skills,
      appliedPosition,
      createdAt: getTodayISO(),
      isDemo: false,
    };

    setCandidates((prev) => [newCandidate, ...prev]);
    return { ok: true, createdId: id };
  };

  const updateCandidate = (
    id: string,
    updates: Omit<Candidate, 'id' | 'createdAt' | 'isDemo'>
  ): ActionResult => {
    const name = updates.name.trim();
    const email = updates.email.trim().toLowerCase();
    const qualification = updates.qualification.trim();
    const experienceSummary = updates.experienceSummary.trim();
    const appliedPosition = updates.appliedPosition.trim();
    const skills = updates.skills.map((s) => s.trim()).filter(Boolean);

    if (!name || !email || !qualification || !appliedPosition) {
      return { ok: false, error: 'Name, email, qualification, and applied position are required.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (candidates.some((c) => c.id !== id && c.email.toLowerCase() === email)) {
      return {
        ok: false,
        error: `Duplicate email prevented: "${email}" belongs to another candidate record.`,
      };
    }
    if (!Number.isFinite(updates.experienceYears) || updates.experienceYears < 0 || updates.experienceYears > 60) {
      return { ok: false, error: 'Experience years must be between 0 and 60.' };
    }
    if (skills.length === 0) {
      return { ok: false, error: 'Enter at least one skill.' };
    }

    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              name,
              email,
              qualification,
              experienceYears: Number(updates.experienceYears),
              experienceSummary: experienceSummary || `${updates.experienceYears} yrs professional experience`,
              skills,
              appliedPosition,
            }
          : c
      )
    );
    return { ok: true };
  };

  const submitApplication = (candidateId: string, jobId: string, initialNotes = ''): ActionResult => {
    const candidate = candidates.find((c) => c.id === candidateId);
    const job = jobs.find((j) => j.id === jobId);

    if (!candidate || !job) {
      return { ok: false, error: 'Select a valid candidate and job requisition.' };
    }
    if (applications.some((a) => a.candidateId === candidateId && a.jobId === jobId)) {
      return {
        ok: false,
        error: `${candidate.name} already has an active application for ${job.title} (${job.id}).`,
      };
    }

    const today = getTodayISO();
    const id = nextApplicationId;
    const newApp: Application = {
      id,
      candidateId,
      jobId,
      status: 'Applied',
      screeningDecision: 'Pending',
      screeningReason: '',
      interviewNotes: initialNotes.trim(),
      appliedAt: today,
      updatedAt: today,
      isDemo: false,
    };

    setApplications((prev) => [newApp, ...prev]);
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, appliedPosition: job.title } : c))
    );
    return { ok: true, createdId: id };
  };

  const updateApplicationStatus = (
    applicationId: string,
    status: ApplicationStatus,
    interviewNotes?: string
  ): ActionResult => {
    const target = applications.find((a) => a.id === applicationId);
    if (!target) {
      return { ok: false, error: 'Application record not found.' };
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status,
              interviewNotes: interviewNotes !== undefined ? interviewNotes : a.interviewNotes,
              updatedAt: getTodayISO(),
            }
          : a
      )
    );
    return { ok: true };
  };

  const updateScreeningDecision = (
    applicationId: string,
    decision: ScreeningDecision,
    reason: string,
    nextStatus?: ApplicationStatus
  ): ActionResult => {
    const trimmedReason = reason.trim();
    if (decision !== 'Pending' && !trimmedReason) {
      return {
        ok: false,
        error: 'Please enter a screening reason or evaluation note for this decision.',
      };
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              screeningDecision: decision,
              screeningReason: trimmedReason,
              status: nextStatus ?? a.status,
              updatedAt: getTodayISO(),
            }
          : a
      )
    );
    return { ok: true };
  };

  const resetDemoData = () => {
    setJobs(DEMO_JOBS);
    setCandidates(DEMO_CANDIDATES);
    setApplications(DEMO_APPLICATIONS);
    setFocusedApplicationId(null);
    setFocusedJobId(null);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <RecruitmentContext.Provider
      value={{
        jobs,
        candidates,
        applications,
        activeTab,
        setActiveTab,
        focusedApplicationId,
        setFocusedApplicationId,
        focusedJobId,
        setFocusedJobId,
        addJob,
        updateJob,
        deleteJob,
        addCandidate,
        updateCandidate,
        submitApplication,
        updateApplicationStatus,
        updateScreeningDecision,
        resetDemoData,
        nextJobId,
        nextCandidateId,
        nextApplicationId,
      }}
    >
      {children}
    </RecruitmentContext.Provider>
  );
};

export function useRecruitment(): RecruitmentContextValue {
  const ctx = useContext(RecruitmentContext);
  if (!ctx) {
    throw new Error('useRecruitment must be used inside RecruitmentProvider');
  }
  return ctx;
}
