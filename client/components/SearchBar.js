'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { debounce } from '@/lib/utils';
import styles from './SearchBar.module.css';

export default function SearchBar({ onSearch, placeholder = 'Search articles…', id = 'search-bar' }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  // Debounced search callback
  const debouncedSearch = useRef(
    debounce((term) => {
      onSearch?.(term);
    }, 300)
  ).current;

  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  const handleChange = useCallback(
    (e) => {
      const newValue = e.target.value;
      setValue(newValue);
      debouncedSearch(newValue);
    },
    [debouncedSearch]
  );

  const handleClear = useCallback(() => {
    setValue('');
    onSearch?.('');
    inputRef.current?.focus();
  }, [onSearch]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        handleClear();
        inputRef.current?.blur();
      }
    },
    [handleClear]
  );

  return (
    <div
      className={`${styles.searchContainer} ${focused ? styles.searchFocused : ''}`}
      id={id}
    >
      <Search size={16} className={styles.searchIcon} />
      <input
        ref={inputRef}
        type="text"
        className={styles.searchInput}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={handleKeyDown}
        aria-label="Search articles"
        id={`${id}-input`}
      />
      {value && (
        <button
          className={styles.clearBtn}
          onClick={handleClear}
          aria-label="Clear search"
          tabIndex={-1}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
