import { useEffect, useRef, useState } from "react";
import searchService, { SearchResults as SearchResultsType } from '../../services/searchService';
import SearchResults from './SearchResults';
import './Search.css';

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-search">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-arrow">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
);

interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

function Search({ value, onChange, onSubmit }: SearchProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultsType>({ users: [], problems: [] });
  const showSearchInput = isHovered || isFocused;
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Clear previous debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Only search if query has 2+ characters
    if (value.trim().length >= 2) {
      setLoading(true);
      setShowResults(true);

      debounceTimerRef.current = setTimeout(async () => {
        try {
          const searchResults = await searchService.search(value);
          setResults(searchResults);
        } catch (err) {
          console.error('Search error:', err);
          setResults({ users: [], problems: [] });
        } finally {
          setLoading(false);
        }
      }, 300); // 300ms debounce
    } else {
      setShowResults(false);
      setResults({ users: [], problems: [] });
      setLoading(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [value]);

  const handleBlur = (e: React.FocusEvent) => {
    // Check if the blur is happening because we're clicking outside
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node)) {
      setIsFocused(false);
      if (!value.trim()) {
        onChange("");
      }
    }
  };

  const handleResultsClose = () => {
    setShowResults(false);
    setIsFocused(false);
    onChange("");
  };

  return (
    <form onSubmit={onSubmit}>
      <div
        ref={containerRef}
        className={`search-container ${showSearchInput ? 'search-container-hover' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <input
          ref={inputRef}
          className="search-input-expandable"
          style={{ display: showSearchInput ? "block" : "none" }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholder="Search users or problems..."
        />
        {showSearchInput ? <ArrowRightIcon /> : <SearchIcon />}
        
        {showResults && (
          <SearchResults
            users={results.users}
            problems={results.problems}
            onClose={handleResultsClose}
            loading={loading}
          />
        )}
      </div>
    </form>
  );
}

export default Search;
