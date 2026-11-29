import api from './api';
import { clearGetResponseCache } from './reuseGets';

export interface CreateBattleRequest {
  problemId: number;
  battleType: 'SELF' | 'FRIEND' | 'RANDOM';
  timeLimit: number;
  opponentId?: number;
}

export interface Battle {
  battleId: number;
  challengerId: number;
  challengerUsername: string;
  challengerCurrentScore?: number;
  opponentId?: number;
  opponentUsername?: string;
  opponentCurrentScore?: number;
  problemId: number;
  problemTitle: string;
  problemSlug: string;
  problemDifficulty?: string;
  battleType: 'SELF' | 'FRIEND' | 'RANDOM';
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  timeLimit: number;
  /** Seconds left by the server's clock (set while ACTIVE). */
  remainingSeconds?: number | null;
  startTime?: string;
  endTime?: string;
  winnerId?: number;
  winnerUsername?: string;
  challengerXpEarned: number;
  opponentXpEarned: number;
  challengerScoreChange?: number;
  opponentScoreChange?: number;
  challengerSubmissionCount?: number;
  opponentSubmissionCount?: number;
  challengerBestScore?: number;
  opponentBestScore?: number;
  challengerTestsPassed?: number;
  opponentTestsPassed?: number;
  totalTestCases?: number;
  challengerExecutionTime?: number;
  opponentExecutionTime?: number;
  challengerMemoryUsed?: number;
  opponentMemoryUsed?: number;
  winReason?: string;
  createdAt: string;
  challengerInArena?: boolean;
  opponentInArena?: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  fullName: string;
  avatar?: string;
  score: number;
  totalXp: number;
  totalBattles: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface BattleStats {
  userId: number;
  username: string;
  score: number;
  totalXp: number;
  rank: number;
  totalBattles: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface SubmitBattleCodeRequest {
  battleId: number;
  problemId: number;
  languageId: number;
  sourceCode: string;
  // Result from online judge submission
  status?: string;
  score?: number;
  testCasesPassed?: number;
  totalTestCases?: number;
  executionTime?: number;
  memoryUsed?: number;
}

export interface BattleSubmission {
  battleSubmissionId?: number;
  submissionId?: number;
  battleId: number;
  userId: number;
  username: string;
  problemId: number;
  languageId: number;
  status: string;
  score?: number;
  executionTime?: number;
  memoryUsed?: number;
  testCasesPassed?: number;
  totalTestCases?: number;
  submittedAt: string;
}

export const getBattleScoreStakes = (
  difficulty?: string,
  battleType: 'SELF' | 'FRIEND' | 'RANDOM' = 'FRIEND'
): { win: number; loss: number; firstTryBonus?: number } => {
  const diff = (difficulty || 'MEDIUM').toUpperCase();
  if (battleType === 'SELF') {
    if (diff === 'EASY') return { win: 10, loss: -5 };
    if (diff === 'HARD') return { win: 30, loss: -15 };
    return { win: 20, loss: -10 };
  }
  if (diff === 'EASY') return { win: 25, loss: -15, firstTryBonus: 5 };
  if (diff === 'HARD') return { win: 60, loss: -25, firstTryBonus: 5 };
  return { win: 40, loss: -20, firstTryBonus: 5 };
};

export const notifyScoreUpdated = () => {
  clearGetResponseCache();
  window.dispatchEvent(new CustomEvent('scoreUpdate'));
};

const battleService = {
  createBattle: async (request: CreateBattleRequest): Promise<Battle> => {
    const response = await api.post('/battles', request);
    return response.data;
  },

  startBattle: async (battleId: number): Promise<Battle> => {
    const response = await api.post(`/battles/${battleId}/start`);
    return response.data;
  },

  endBattle: async (battleId: number): Promise<Battle> => {
    const response = await api.post(`/battles/${battleId}/end`);
    return response.data;
  },

  getBattle: async (battleId: number): Promise<Battle> => {
    const response = await api.get(`/battles/${battleId}`);
    return response.data;
  },

  getMyBattles: async (): Promise<Battle[]> => {
    const response = await api.get('/battles/my-battles');
    return response.data;
  },

  getActiveBattles: async (): Promise<Battle[]> => {
    const response = await api.get('/battles/active');
    return response.data;
  },

  // Cancel a battle (creator or opponent can cancel/decline)
  cancelBattle: async (battleId: number): Promise<any> => {
    const response = await api.delete(`/battles/${battleId}`);
    return response.data;
  },

  // Accept a pending friend battle (opponent)
  acceptBattle: async (battleId: number): Promise<Battle> => {
    const response = await api.post(`/battles/${battleId}/accept`);
    return response.data;
  },

  // Mark that current user has joined the battle arena
  joinArena: async (battleId: number): Promise<Battle> => {
    const response = await api.post(`/battles/${battleId}/join-arena`);
    return response.data;
  },

  // Surrender the battle (gives win to opponent)
  surrenderBattle: async (battleId: number): Promise<Battle> => {
    const response = await api.post(`/battles/${battleId}/surrender`);
    return response.data;
  },

  submitBattleCode: async (request: SubmitBattleCodeRequest): Promise<BattleSubmission> => {
    const response = await api.post('/battles/submit', request);
    return response.data;
  },

  getBattleSubmissions: async (battleId: number): Promise<BattleSubmission[]> => {
    const response = await api.get(`/battles/${battleId}/submissions`);
    return response.data;
  },

  getLeaderboard: async (limit = 50): Promise<LeaderboardEntry[]> => {
    const response = await api.get(`/battles/leaderboard?limit=${limit}`);
    return response.data;
  },

  getMyBattleStats: async (): Promise<BattleStats> => {
    const response = await api.get('/battles/my-stats');
    return response.data;
  },

  getUserBattleStats: async (userId: number): Promise<BattleStats> => {
    const response = await api.get(`/battles/stats/${userId}`);
    return response.data;
  },
};

export default battleService;
