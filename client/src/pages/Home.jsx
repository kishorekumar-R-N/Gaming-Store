import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, Calendar } from 'lucide-react';
import HeroCarousel from '../components/common/HeroCarousel';
import GameCard from '../components/games/GameCard';
import { gamesAPI } from '../services/api';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [ordering, setOrdering] = useState('-rating');
  const [gamesData, setGamesData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGames = async () => {
    try {
      setIsLoading(true);
      const response = await gamesAPI.getGames({
        page: currentPage,
        page_size: 20,
        search: searchTerm,
        ordering: ordering
      });
      setGamesData(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load games. Please try again.');
      console.error('Error fetching games:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, [currentPage, searchTerm, ordering]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchGames();
  };

  const handleOrderingChange = (newOrdering) => {
    setOrdering(newOrdering);
    setCurrentPage(1);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-epic-dark-gray flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-white mb-4">Something went wrong</h2>
          <p className="text-epic-gray mb-6">{error}</p>
          <button 
            onClick={fetchGames} 
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-epic-dark-gray">
      {/* Hero Section with Carousel */}
      <HeroCarousel />

      {/* Search and Filter Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-epic-gray h-5 w-5" />
              <input
                type="text"
                placeholder="Search games..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-epic-card-bg border border-epic-border rounded-lg text-white placeholder-epic-gray focus:outline-none focus:border-epic-blue transition-colors"
              />
            </div>
          </form>

          {/* Sort Options */}
          <div className="flex items-center gap-3">
            <Filter className="text-epic-gray h-5 w-5" />
            <select
              value={ordering}
              onChange={(e) => handleOrderingChange(e.target.value)}
              className="bg-epic-card-bg border border-epic-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-epic-blue transition-colors"
            >
              <option value="-rating">Highest Rated</option>
              <option value="rating">Lowest Rated</option>
              <option value="-released">Newest First</option>
              <option value="released">Oldest First</option>
              <option value="name">A to Z</option>
              <option value="-name">Z to A</option>
            </select>
          </div>
        </div>

        {/* Games Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-epic-card-bg rounded-lg h-64 mb-4"></div>
                <div className="h-4 bg-epic-card-bg rounded mb-2"></div>
                <div className="h-3 bg-epic-card-bg rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : gamesData?.results?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {gamesData.results.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>

            {/* Pagination */}
            {(gamesData.previous || gamesData.next) && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={!gamesData.previous}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-epic-gray">
                  Page {currentPage}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  disabled={!gamesData.next}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-white mb-2">No games found</h3>
            <p className="text-epic-gray">
              {searchTerm ? `No games match "${searchTerm}"` : 'No games available at the moment'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
