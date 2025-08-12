import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Calendar, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const GameCard = ({ game }) => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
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

  const formatDate = (dateString) => {
    if (!dateString) return 'TBA';
    return new Date(dateString).toLocaleDateString();
  };

  const formatRating = (rating) => {
    return rating ? rating.toFixed(1) : 'N/A';
  };

  return (
    <div className="epic-game-card">
      <Link to={`/game/${game.id}`}>
        <div className="relative overflow-hidden">
          <img
            src={game.background_image || '/api/placeholder/400/200'}
            alt={game.name}
            className="epic-game-card-image"
            onError={(e) => {
              e.target.src = '/api/placeholder/400/200';
            }}
          />
          {game.rating && (
            <div className="absolute top-2 right-2 bg-black bg-opacity-80 text-white px-2 py-1 rounded flex items-center space-x-1">
              <Star className="h-4 w-4 fill-[#ffd700] text-[#ffd700]" />
              <span className="text-sm font-semibold">{formatRating(game.rating)}</span>
            </div>
          )}
        </div>
      </Link>

      <div className="epic-game-card-content">
        <Link to={`/game/${game.id}`}>
          <h3 className="epic-game-title hover:text-[#0074e4] transition-colors">
            {game.name}
          </h3>
        </Link>

        <div className="flex items-center justify-between text-sm text-[#cccccc] mb-3">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(game.released)}</span>
          </div>
          <div className="epic-game-price">
            ${game.price || '59.99'}
          </div>
        </div>

        {game.genres && game.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {game.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.id}
                className="bg-[#333333] text-[#cccccc] px-2 py-1 rounded text-xs hover:bg-[#0074e4] hover:text-white transition-colors"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={handleAddToCart}
          className="w-full epic-button flex items-center justify-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  );
};

export default GameCard;