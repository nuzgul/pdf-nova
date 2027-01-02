import type { Resume } from '@/lib/resume/model';

/**
 * Resume AI contract (POST /api/ai/resume). Shared by the route and the Resume Builder workspace, so it stays free
 * of server-only imports. The resume text is extracted in the browser; only that text is sent.
 */
/** review: weak points · import: the file into the form · fix: the whole resume rewritten ("Quick fix with AI"). */
export type ResumeAiMode = 'review' | 'import' | 'fix';

export interface ResumeAiRequest {
  mode: ResumeAiMode;
  text: string;
  /** Review and fix: the job ad the resume is read against. */
  jobAd?: string;
  /** Page language, for the wording of the answer (the review follows the resume's own language). */
  locale?: string;
}

export type Severity = 'high' | 'medium' | 'low';
export const REVIEW_SECTIONS = [
  'contact',
  'summary',
  'experience',
  'education',
  'skills',
  'languages',
  'certifications',
  'other',
] as const;
export type ReviewSection = (typeof REVIEW_SECTIONS)[number];

export interface WeakPoint {
  section: ReviewSection;
  severity: Severity;
  issue: string;
  /** Text copied from the resume (may be empty when something is missing). */
  original: string;
  suggestion: string;
}
export interface ResumeReview {
  summary: string;
  weakPoints: WeakPoint[];
}
export type ResumeAiResponse =
  | { mode: 'review'; review: ResumeReview }
  | { mode: 'import'; resume: Resume }
  | { mode: 'fix'; resume: Resume; changes: string[] };

export const RESUME_AI_LIMITS = {
  /** Characters accepted in a request. */
  textChars: 40_000,
  jobAdChars: 8_000,
  /** What the model gets: the provider's per-minute token limit is small, so a long resume is cut. */
  promptChars: 12_000,
  jobAdPromptChars: 3_000,
  weakPoints: 12,
  /** Quick fix: at most this many "what changed" lines. */
  changes: 12,
} as const;
