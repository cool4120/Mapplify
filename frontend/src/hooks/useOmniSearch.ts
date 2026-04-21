import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { searchApi, SearchResult } from '../api/search';

export const useOmniSearch = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debouncing logic: Wait 400ms before sending query natively to API
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);
    return () => clearTimeout(handler);
  }, [query]);

  // Use SWR to auto-cache queries perfectly
  const { data, isLoading } = useSWR<SearchResult[]>(
    debouncedQuery && debouncedQuery.length >= 2 ? ['autocomplete', debouncedQuery] : null,
    ([, q]) => searchApi.autocomplete(q as string),
    { keepPreviousData: true }
  );

  return {
    query,
    setQuery,
    results: data || [],
    isLoading,
  };
};
