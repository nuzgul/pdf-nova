/**
 * AI document assistant contract. Shared by the API route (server) and the AI
 * workspace (client) — keep it free of server-only imports.
 *
 * Privacy model: the browser extracts page text locally with pdf.js and sends
 * only that text (never the PDF file) to /api/ai.
 */
export type AiTask = 'ask' | 'summarize' | 'study';

export interface AiPage {
  /** 1-based page number in the original PDF. */
  page: number;
  text: string;
}

export interface AiDocument {
  title: string;
  pages: AiPage[];
}

export interface AiTurn {
  question: string;
  answer: string;
}

export interface AiRequestBody {
  /** Tool slug: decides the task and the entitlement checked. */
  tool: string;
  documents: AiDocument[];
  /** Required for "ask"; ignored for summarize/study. */
  question?: string;
  /** Earlier questions and answers in this conversation (oldest first). */
  history?: AiTurn[];
}

export interface AiCitation {
  /** Index into the request's `documents`. */
  document: number;
  /** First and last cited page (1-based, from AiPage.page). */
  page: number;
  endPage: number;
  quote: string;
}

/** Answer text split where citations attach (mirrors the API's cited text blocks). */
export interface AiSegment {
  text: string;
  citations: AiCitation[];
}

export interface AiResponseBody {
  segments: AiSegment[];
  /** True when the answer hit the length limit and was cut short. */
  truncated: boolean;
}

/** Tools served by /api/ai and the task each runs. */
export const AI_TOOLS: Record<string, { task: AiTask; maxDocuments: number }> = {
  'ask-pdf': { task: 'ask', maxDocuments: 1 },
  'ask-multiple-pdfs': { task: 'ask', maxDocuments: 5 },
  'summarize-pdf': { task: 'summarize', maxDocuments: 1 },
  'pdf-study-guide': { task: 'study', maxDocuments: 1 },
};

export const AI_LIMITS = {
  /** Total characters of page text per request (~300k tokens) — longer documents are rejected, not truncated. */
  totalChars: 1_200_000,
  questionChars: 4_000,
  historyTurns: 10,
} as const;
