import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { gamesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Star, Calendar, Globe, Plus, ArrowLeft, Monitor, Cpu, HardDrive, Zap } from 'lucide-react';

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

  const { data: requirements } = useQuery({
    queryKey: ['game-requirements', id],
    queryFn: () => gamesAPI.getGameRequirements(id).then(res => res.data),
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

  const formatRequirementsText = (text) => {
    if (!text) return null;
    
    // Split by common patterns and format
    return text.split(/(?:\n|<br\s*\/?>)/).map((line, index) => (
      <div key={index} className="mb-1">
        {line.trim()}
      </div>
    ));
  };

  const RequirementsCard = ({ title, requirements, icon: Icon }) => {
    if (!requirements || Object.keys(requirements).length === 0) {
      return null;
    }

    return (
      <div className="bg-[#1a1a1a] rounded-lg p-6 border border-[#333333]">
        <div className="flex items-center space-x-2 mb-4">
          <Icon className="h-6 w-6 text-[#0074e4]" />
          <h4 className="text-lg font-semibold text-white">{title}</h4>
        </div>
        
        <div className="space-y-4">
          {requirements.minimum && (
            <div>
              <h5 className="font-medium text-[#cccccc] mb-2">Minimum Requirements</h5>
              <div className="text-sm text-[#cccccc] bg-[#0f0f0f] p-3 rounded border border-[#333333]">
                {formatRequirementsText(requirements.minimum)}
              </div>
            </div>
          )}
          
          {requirements.recommended && (
            <div>
              <h5 className="font-medium text-[#cccccc] mb-2">Recommended Requirements</h5>
              <div className="text-sm text-[#cccccc] bg-[#0f0f0f] p-3 rounded border border-[#333333]">
                {formatRequirementsText(requirements.recommended)}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0074e4]"></div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="text-center py-12">
        <p className="text-[#ff6b35]">Error loading game details</p>
        <button onClick={() => navigate('/')} className="epic-button mt-4">
          Go Back Home
        </button>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'TBA';
    return new Date(dateString).toLocaleDateString();
  };

  const getIconForPlatform = (platformName) => {
    const name = platformName.toLowerCase();
    if (name.includes('pc') || name.includes('windows')) return Monitor;
    if (name.includes('playstation')) return Monitor;
    if (name.includes('xbox')) return Monitor;
    if (name.includes('nintendo')) return Monitor;
    return Cpu;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-[#0074e4] hover:text-[#005bb8] mb-6 transition-colors"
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
          <h1 className="text-4xl font-bold mb-4 text-white">{game.name}</h1>
          
          <div className="flex items-center space-x-4 mb-4">
            {game.rating && (
              <div className="flex items-center space-x-1">
                <Star className="h-5 w-5 fill-[#ffd700] text-[#ffd700]" />
                <span className="font-semibold text-white">{game.rating.toFixed(1)}</span>
                <span className="text-[#cccccc]">({game.ratings_count} reviews)</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="flex items-center space-x-2 text-[#cccccc] mb-2">
                <Calendar className="h-4 w-4" />
                <span>Released: {formatDate(game.released)}</span>
              </div>
              {game.website && (
                <div className="flex items-center space-x-2 text-[#cccccc] mb-2">
                  <Globe className="h-4 w-4" />
                  <a href={game.website} target="_blank" rel="noopener noreferrer" className="text-[#0074e4] hover:text-[#005bb8] hover:underline">
                    Official Website
                  </a>
                </div>
              )}
            </div>
          </div>

          {game.genres && game.genres.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2 text-white">Genres</h3>
              <div className="flex flex-wrap gap-2">
                {game.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="bg-[#0074e4] text-white px-3 py-1 rounded text-sm hover:bg-[#005bb8] transition-colors"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {game.platforms && game.platforms.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2 text-white">Platforms</h3>
              <div className="flex flex-wrap gap-2">
                {game.platforms.map((platform) => (
                  <span
                    key={platform.platform.id}
                    className="bg-[#333333] text-[#cccccc] px-3 py-1 rounded text-sm hover:bg-[#0074e4] hover:text-white transition-colors"
                  >
                    {platform.platform.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="text-3xl font-bold text-[#0074e4] mb-4">
              ${game.price || '59.99'}
            </div>
            <button
              onClick={handleAddToCart}
              className="epic-button flex items-center space-x-2 text-lg px-6 py-3"
            >
              <Plus className="h-5 w-5" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>

      {/* Description */}
      {game.description_raw && (
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg mb-8">
          <h2 className="text-2xl font-bold mb-4 text-white">About This Game</h2>
          <p className="text-[#cccccc] leading-relaxed whitespace-pre-line">
            {game.description_raw}
          </p>
        </div>
      )}

      {/* System Requirements */}
      {requirements && requirements.requirements && Object.keys(requirements.requirements).length > 0 && (
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2 text-white">
            <Zap className="h-6 w-6 text-[#0074e4]" />
            <span>System Requirements</span>
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(requirements.requirements).map(([platformName, platformReqs]) => {
              const IconComponent = getIconForPlatform(platformName);
              return (
                <RequirementsCard
                  key={platformName}
                  title={platformName}
                  requirements={platformReqs}
                  icon={IconComponent}
                />
              );
            })}
          </div>
          
          {requirements.platforms && requirements.platforms.length > 0 && (
            <div className="mt-6 p-4 bg-[#0074e4]/10 rounded-lg border border-[#0074e4]/20">
              <h3 className="font-semibold text-[#0074e4] mb-2">Supported Platforms:</h3>
              <div className="flex flex-wrap gap-2">
                {requirements.platforms.map((platform) => (
                  <span
                    key={platform.id}
                    className="bg-[#0074e4] text-white px-3 py-1 rounded text-sm"
                  >
                    {platform.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Screenshots */}
      {screenshots && screenshots.results && screenshots.results.length > 0 && (
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-white">Screenshots</h2>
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