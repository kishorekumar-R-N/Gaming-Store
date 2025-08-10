import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { gamesAPI } from '../services/api';
import GameCard from '../components/games/GameCard';
import { Search, Filter } from 'lucide-react';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [ordering, setOrdering] = useState('-rating');

  const { data: gamesData, isLoading, error } = useQuery({
    queryKey: ['games', currentPage, searchTerm, ordering],
    queryFn: () => gamesAPI.getGames({
      page: currentPage,
      page_size: 20,
      search: searchTerm,
      ordering: ordering
    }).then(res => res.data),
    keepPreviousData: true
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleOrderingChange = (newOrdering) => {
    setOrdering(newOrdering);
    setCurrentPage(1);
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading games: {error.message}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 mb-8 rounded-lg">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Welcome to GameStore
          </h1>
          <p className="text-xl md:text-2xl mb-8">
            Discover and purchase the latest games
          </p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <form onSubmit={handleSearch} className="flex-1 flex">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search games..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <button type="submit" className="btn-primary ml-2">
              Search
            </button>
          </form>

          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-600" />
            <select
              value={ordering}
              onChange={(e) => handleOrderingChange(e.target.value)}
              className="input-field"
            >
              <option value="-rating">Highest Rated</option>
              <option value="-released">Newest</option>
              <option value="released">Oldest</option>
              <option value="name">Name A-Z</option>
              <option value="-name">Name Z-A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Games Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="card animate-pulse">
              <div className="bg-gray-300 h-48 w-full"></div>
              <div className="p-4">
                <div className="bg-gray-300 h-4 mb-2 rounded"></div>
                <div className="bg-gray-300 h-3 mb-2 rounded w-2/3"></div>
                <div className="bg-gray-300 h-8 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {gamesData?.results?.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>

          {/* Pagination */}
          {gamesData && (
            <div className="flex justify-center items-center space-x-4 mt-8">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>
              
              <span className="text-gray-600">
                Page {currentPage}
              </span>
              
              <button
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={!gamesData.next}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* No results */}
      {gamesData?.results?.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No games found. Try adjusting your search.</p>
        </div>
      )}
    </div>
  );
};

export default Home;    