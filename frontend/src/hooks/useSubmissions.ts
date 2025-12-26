import { useState } from 'react';
import { onlineJudgeService } from '../services/onlineJudgeService';

interface Submission {
  submissionId: number;
  problemTitle: string;
  problemSlug: string;
  languageName: string;
  status: string;
  executionTime: number;
  memoryUsed: number;
  score: number;
  submittedAt: string;
  testCasesPassed: number;
  totalTestCases: number;
  sourceCode: string;
}

export const useSubmissions = (problemId?: number) => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const fetchSubmissions = async () => {
    try {
      setLoadingSubmissions(true);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await onlineJudgeService.getUserSubmissions(0, 50, user.userId);
      const data = response.data || response;
      const allSubmissions = data.content || [];

      if (problemId) {
        const filtered = allSubmissions.filter((sub: Submission) =>
          sub.problemTitle?.toLowerCase().includes(problemId.toString())
        );
        setSubmissions(filtered);
      } else {
        setSubmissions(allSubmissions);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
      setSubmissions([]);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  return {
    submissions,
    loadingSubmissions,
    fetchSubmissions,
  };
};
