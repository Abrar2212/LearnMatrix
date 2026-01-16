import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onlineJudgeService, Problem } from '../../services/onlineJudgeService';
import Navbar from '../../components/navbar/navbar';
import ProblemsHeader from '../../components/online-judge/ProblemsHeader';
import DifficultyFilterComponent from '../../components/online-judge/DifficultyFilter';
import ProblemsTable from '../../components/online-judge/ProblemsTable';
import Footer from '../home/footer/footer';
import './ProblemsPage.css';

type DifficultyFilterType = 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';

const ProblemsPage: React.FC = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DifficultyFilterType>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProblems();
  }, [filter]);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const difficulty = filter === 'ALL' ? undefined : filter;
      const response = await onlineJudgeService.getProblems(0, 50, difficulty);
      setProblems(response.content || response);
    } catch (error) {
      console.error('Error fetching problems:', error);
      alert('Please login to access problems');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const filteredProblems = problems.filter((problem) =>
    problem.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="problems-page">
        <Navbar />
        <div className="problems-page-content">
          <div className="loading">Loading problems...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="problems-page">
      <Navbar />
      <div className="problems-page-content">
        <ProblemsHeader
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onBackClick={() => navigate('/dashboard')}
        />

        <DifficultyFilterComponent
          activeFilter={filter}
          onFilterChange={setFilter}
        />

        <ProblemsTable
          problems={filteredProblems}
          onRowClick={(slug) => navigate(`/online-judge/problems/${slug}`)}
        />
      </div>
      <Footer />
    </div>
  );
};

export default ProblemsPage;
