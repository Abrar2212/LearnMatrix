import { api } from './api';

const API_BASE = '/online-judge';

export interface Problem {
  problemId: number;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  acceptanceRate: number;
  totalSubmissions: number;
  tags: string[];
  isSolved: boolean;
}

export interface ProblemDetail {
  problemId: number;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  explanation: string;
  hints: string;
  tags: string[];
}

export interface Language {
  languageId: number;
  languageName: string;
  languageCode: string;
  version: string;
}

export interface SubmitCodeRequest {
  problemId: number;
  languageId: number;
  sourceCode: string;
  userId?: number;
}

export interface SubmissionResult {
  submissionId: number;
  status: string;
  executionTime: number;
  memoryUsed: number;
  testCasesPassed: number;
  totalTestCases: number;
  score: number;
  errorMessage?: string;
  compileOutput?: string;
}

export const onlineJudgeService = {
  // Get all problems with pagination
  getProblems: async (page = 0, size = 20, difficulty?: string) => {
    const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
    if (difficulty) params.append('difficulty', difficulty);
    
    const response = await api.get(`${API_BASE}/problems?${params}`);
    return response.data;
  },

  // Get problem by slug
  getProblemBySlug: async (slug: string) => {
    const response = await api.get<ProblemDetail>(`${API_BASE}/problems/${slug}`);
    return response.data;
  },

  // Get all supported languages
  getLanguages: async () => {
    const response = await api.get<Language[]>(`${API_BASE}/languages`);
    return response.data;
  },

  // Submit code
  submitCode: async (data: SubmitCodeRequest) => {
    const response = await api.post<SubmissionResult>(`${API_BASE}/submissions`, data);
    return response.data;
  },

  // Run code (same as submit but for testing)
  runCode: async (data: SubmitCodeRequest) => {
    const response = await api.post<SubmissionResult>(`${API_BASE}/submissions/run`, data);
    return response.data;
  },

  // Get user submissions
  getUserSubmissions: async (page = 0, size = 10, userId?: number) => {
    const params = new URLSearchParams({ page: page.toString(), size: size.toString() });
    if (userId) params.append('userId', userId.toString());
    const response = await api.get(`${API_BASE}/submissions/user?${params}`);
    return response.data;
  },
};
