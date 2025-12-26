import React from 'react';
import ActionButton from '../button/ActionButton';

type DifficultyFilter = 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';

interface DifficultyFilterProps {
  activeFilter: DifficultyFilter;
  onFilterChange: (filter: DifficultyFilter) => void;
}

const DifficultyFilter: React.FC<DifficultyFilterProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  const filters: { label: string; value: DifficultyFilter; color: 'primary' | 'success' | 'secondary' | 'error' }[] = [
    { label: 'All', value: 'ALL', color: 'primary' },
    { label: 'Easy', value: 'EASY', color: 'success' },
    { label: 'Medium', value: 'MEDIUM', color: 'secondary' },
    { label: 'Hard', value: 'HARD', color: 'error' },
  ];

  return (
    <div className="filter-tabs flex gap-2 max-w-[1400px] mx-auto mb-5 pb-4 border-b border-gray-700">
      {filters.map((filter) => (
        <ActionButton
          key={filter.value}
          variant={activeFilter === filter.value ? 'contained' : 'outlined'}
          color={filter.color}
          onClick={() => onFilterChange(filter.value)}
        >
          {filter.label}
        </ActionButton>
      ))}
    </div>
  );
};

export default DifficultyFilter;
