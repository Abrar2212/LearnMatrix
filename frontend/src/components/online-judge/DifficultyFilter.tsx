import React from 'react';

type DifficultyFilter = 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';

interface DifficultyFilterProps {
  activeFilter: DifficultyFilter;
  onFilterChange: (filter: DifficultyFilter) => void;
}

const filters: { label: string; value: DifficultyFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Easy', value: 'EASY' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Hard', value: 'HARD' },
];

const DifficultyFilter: React.FC<DifficultyFilterProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  return (
    <div className="filter-tabs" role="tablist" aria-label="Filter by difficulty">
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          role="tab"
          aria-selected={activeFilter === filter.value}
          className={`filter-tab filter-tab--${filter.value.toLowerCase()} ${activeFilter === filter.value ? 'active' : ''}`}
          onClick={() => onFilterChange(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
};

export default DifficultyFilter;
