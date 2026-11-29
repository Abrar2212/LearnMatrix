import api from './api';

export interface UserSearchResult {
  userId: number;
  username: string;
  fullName: string;
  profilePictureUrl?: string;
  title?: string;
  bio?: string;
  score?: number;
}

export interface ProblemSearchResult {
  problemId: number;
  title: string;
  slug: string;
  difficulty: string;
  acceptanceRate?: number;
}

export interface SearchResults {
  users: UserSearchResult[];
  problems: ProblemSearchResult[];
}

class SearchService {
  async search(query: string): Promise<SearchResults> {
    if (!query || query.trim().length === 0) {
      return { users: [], problems: [] };
    }
    
    const response = await api.get('/search', {
      params: { q: query }
    });
    
    return response.data;
  }
}

export default new SearchService();
