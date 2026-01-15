import api from './api';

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
  opponentId?: number;
  opponentUsername?: string;
  problemId: number;
  problemTitle: string;
  problemSlug: string;
  battleType: 'SELF' | 'FRIEND' | 'RANDOM';
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  timeLimit: number;
  startTime?: string;
  endTime?: string;
  winnerId?: number;
  winnerUsername?: string;
  challengerXpEarned: number;
  opponentXpEarned: number;
  createdAt: string;
  challengerInArena?: boolean;
  opponentInArena?: boolean;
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
  submissionId: number;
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
};

export default battleService;
