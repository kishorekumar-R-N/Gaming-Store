import React, { createContext, useContext, useState, useCallback } from 'react';

const SearchContext = createContext(null);

export const SearchProvider = ({ children }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const updateSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  return (
    <SearchContext.Provider value={{ searchTerm, updateSearch }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearch must be used within a SearchProvider');
  return ctx;
};
