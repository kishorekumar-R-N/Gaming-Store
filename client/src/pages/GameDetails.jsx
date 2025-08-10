import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { gamesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Star, Calendar, Globe, Plus, ArrowLeft } from 'lucide-react';

const GameDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const { data: game, isLoading, error } = useQuery({
    queryKey: ['game', id],
    queryFn: () => gamesAPI.getGame(id).then(res => res.data)
  });

  const { data: screenshots } = useQuery({
    queryKey: ['game-screenshots', id],
    queryFn: () => gamesAPI.getGameScreenshots(id).then(res => res.data),
    enabled: !!id
  });

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }

    const result = await addToCart(game);
    if (result.success) {
      alert('Game added to cart!');
    } else {
      alert(result.error || 'Failed to add to cart');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error loading game details</p>
        <button onClick={() => navigate('/')} className="btn-primary mt-4">
          Go Back Home
        </button>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'TBA';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-6"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Game Image */}
        <div>
          <img
            src={game.background_image || '/api/placeholder/600/400'}
            alt={game.name}
            className="w-full rounded-lg shadow-lg"
            onError={(e) => {
              e.target.src = '/api/placeholder/600/400';
            }}
          />
        </div>

        {/* Game Info */}
        <div>
          <h1 className="text-4xl font-bold mb-4">{game.name}</h1>
          
          <div className="flex items-center space-x-4 mb-4">
            {game.rating && (
              <div className="flex items-center space-x-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{game.rating.toFixed(1)}</span>
                <span className="text-gray-600">({game.ratings_count} reviews)</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="flex items-center space-x-2 text-gray-600 mb-2">
                <Calendar className="h-4 w-4" />
                <span>Released: {formatDate(game.released)}</span>
              </div>
              {game.website && (
                <div className="flex items-center space-x-2 text-gray-600 mb-2">
                  <Globe className="h-4 w-4" />
                  <a href={game.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Official Website
                  </a>
                </div>
              )}
            </div>
          </div>

          {game.genres && game.genres.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Genres</h3>
              <div className="flex flex-wrap gap-2">
                {game.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {game.platforms && game.platforms.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Platforms</h3>
              <div className="flex flex-wrap gap-2">
                {game.platforms.map((platform) => (
                  <span
                    key={platform.platform.id}
                    className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                  >
                    {platform.platform.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="text-3xl font-bold text-green-600 mb-4">
              ${game.price || '59.99'}
            </div>
            <button
              onClick={handleAddToCart}
              className="btn-primary flex items-center space-x-2 text-lg px-6 py-3"
            >
              <Plus className="h-5 w-5" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>

      {/* Description */}
      {game.description_raw && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-bold mb-4">About This Game</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {game.description_raw}
          </p>
        </div>
      )}

      {/* Screenshots */}
      {screenshots && screenshots.results && screenshots.results.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Screenshots</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {screenshots.results.map((screenshot, index) => (
              <img
                key={screenshot.id}
                src={screenshot.image}
                alt={`${game.name} screenshot ${index + 1}`}
                className="w-full h-48 object-cover rounded-lg hover:scale-105 transition-transform cursor-pointer"
                onClick={() => window.open(screenshot.image, '_blank')}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GameDetails;