export type ApplicationStatus =
  | 'Applied'
  | 'Screening'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Screening',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export type ScreeningDecision =
  | 'Pending'
  | 'Recommended'
  | 'On Hold'
  | 'Not Suitable';

export const SCREENING_DECISIONS: ScreeningDecision[] = [
  'Pending',
  'Recommended',
  'On Hold',
  'Not Suitable',
];

export interface JobRequisition {
  id: string;
  title: string;
  department: string;
  location: string;
  openings: number;
  description: string;
  createdAt: string;
  isDemo: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  qualification: string;
  experienceYears: number;
  experienceSummary: string;
  skills: string[];
  appliedPosition: string;
  createdAt: string;
  isDemo: boolean;
}

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  status: ApplicationStatus;
  screeningDecision: ScreeningDecision;
  screeningReason: string;
  interviewNotes: string;
  appliedAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export type NavigationTab =
  | 'dashboard'
  | 'requisitions'
  | 'candidates'
  | 'applications'
  | 'screening'
  | 'reports'
  | 'test-cases'
  | 'help';
