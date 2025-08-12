import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Play, ShoppingCart, Heart, ExternalLink, Youtube } from 'lucide-react';
import { gamesAPI } from '../../services/api';

const defaultSlides = [
  {
    heading: 'Legendary Adventures Await',
    subheading: 'Immerse yourself in epic tales with hand-picked premium titles and exclusive discoveries that define the future of gaming.',
    ctaText: 'Explore Collection',
    ctaHref: '#browse',
    price: 'FREE',
    originalPrice: null,
    discount: null,
    fallbackColor: 'from-slate-900 to-black',
    youtubeUrl: 'https://www.youtube.com/c/EpicGames'
  },
  {
    heading: 'Latest Releases & Exclusives',
    subheading: 'Be the first to experience groundbreaking titles with day-one access to the most anticipated releases and platform exclusives.',
    ctaText: 'Discover New',
    ctaHref: '#new',
    price: '$59.99',
    originalPrice: null,
    discount: null,
    fallbackColor: 'from-slate-900 to-black',
    youtubeUrl: 'https://www.youtube.com/c/EpicGames'
  },
  {
    heading: 'Curated Gaming Excellence',
    subheading: 'Access premium deals, intelligent recommendations, and personalized collections crafted for discerning gamers worldwide.',
    ctaText: 'View Offers',
    ctaHref: '#deals',
    price: 'UP TO 75% OFF',
    originalPrice: null,
    discount: null,
    fallbackColor: 'from-slate-900 to-black',
    youtubeUrl: 'https://www.youtube.com/c/EpicGames'
  }
];

const HeroCarousel = ({
  slides: propSlides,
  autoPlayMs = 8000,
  fetchPopular = true,
  limit = 6,
  forceGames = [
    {
      nameMatch: /witcher 3/i,
      heading: 'The Witcher 3: Wild Hunt – Complete Edition',
      subOverride: 'Experience the definitive edition of the award-winning RPG masterpiece. Winner of over 250 Game of the Year awards, featuring all expansions and enhanced content.',
      fallbackColor: 'from-slate-900 to-black',
      price: '$39.99',
      originalPrice: '$49.99',
      discount: 20,
      youtubeUrl: 'https://www.youtube.com/watch?v=c0i88t0Kacs'
    }
  ]
}) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [popularGames, setPopularGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageLoaded, setImageLoaded] = useState({});

  const derivedSlides = React.useMemo(() => {
    if (propSlides && propSlides.length) return propSlides;
    
    let core = [];
    if (popularGames.length) {
      core = popularGames.map((g, idx) => {
        // Generate professional descriptions based on game data
        const generateDescription = (game) => {
          const templates = [
            `Embark on an extraordinary journey in this critically acclaimed ${game.genres?.[0]?.name?.toLowerCase() || 'adventure'} that has captivated millions of players worldwide.`,
            `Experience next-generation gameplay in this groundbreaking title that redefines the ${game.genres?.[0]?.name?.toLowerCase() || 'gaming'} genre with stunning visuals and immersive storytelling.`,
            `Discover why critics and players alike have praised this masterful ${game.genres?.[0]?.name?.toLowerCase() || 'experience'} as a defining moment in interactive entertainment.`,
            `Step into a world where innovation meets artistry in this award-winning ${game.genres?.[0]?.name?.toLowerCase() || 'adventure'} that pushes the boundaries of what games can achieve.`
          ];
          return templates[idx % templates.length];
        };

        return {
          rawName: g.name,
          heading: g.name,
          subheading: generateDescription(g),
          ctaText: 'Add to Library',
          ctaHref: `/game/${g.id}`,
          backgroundImage: g.background_image,
          fallbackColor: 'from-slate-900 to-black',
          rating: g.rating,
          releaseYear: g.released ? new Date(g.released).getFullYear() : null,
          genres: g.genres?.slice(0, 3).map(genre => genre.name) || [],
          price: idx === 0 ? 'FREE' : `$${(Math.random() * 50 + 10).toFixed(2)}`,
          originalPrice: idx % 3 === 0 ? `$${(Math.random() * 30 + 60).toFixed(2)}` : null,
          discount: idx % 3 === 0 ? Math.floor(Math.random() * 50 + 25) : null,
          platforms: g.platforms?.slice(0, 3).map(p => p.platform.name) || [],
          youtubeUrl: 'https://www.youtube.com/c/EpicGames' // Default Epic Games channel
        };
      });

      // Promote forced games with enhanced descriptions
      const promoted = [];
      forceGames.forEach(fg => {
        const matchIndex = core.findIndex(c => fg.nameMatch.test(c.rawName));
        if (matchIndex !== -1) {
          const found = core.splice(matchIndex, 1)[0];
          promoted.push({
            ...found,
            heading: fg.heading || found.heading,
            subheading: fg.subOverride || found.subheading,
            price: fg.price || found.price,
            originalPrice: fg.originalPrice || found.originalPrice,
            discount: fg.discount || found.discount,
            youtubeUrl: fg.youtubeUrl || found.youtubeUrl
          });
        } else {
          promoted.push({
            heading: fg.heading,
            subheading: fg.subOverride,
            ctaText: 'Add to Library',
            ctaHref: '#',
            fallbackColor: fg.fallbackColor,
            price: fg.price || '$59.99',
            originalPrice: fg.originalPrice,
            discount: fg.discount,
            genres: ['Action', 'RPG', 'Adventure'],
            youtubeUrl: fg.youtubeUrl || 'https://www.youtube.com/c/EpicGames'
          });
        }
      });
      return [...promoted, ...core];
    }
    
    return defaultSlides;
  }, [propSlides, popularGames, forceGames]);

  const count = derivedSlides.length;

  const goTo = useCallback((i) => {
    const next = (i + count) % count;
    setIndex(next);
  }, [count]);

  const next = useCallback(() => goTo(index + 1), [index, goTo]);
  const prev = useCallback(() => goTo(index - 1), [index, goTo]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, autoPlayMs);
    return () => clearInterval(id);
  }, [paused, count, autoPlayMs]);

  useEffect(() => {
    if (!fetchPopular || (propSlides && propSlides.length)) return;
    let ignore = false;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await gamesAPI.getGames({ 
          page_size: limit, 
          ordering: '-rating,-released',
          dates: '2020-01-01,2024-12-31',
          metacritic: '75,100'
        });
        if (!ignore) {
          const games = Array.isArray(data.results) ? 
            data.results.filter(g => g.background_image && g.name && g.rating > 4.2) : [];
          setPopularGames(games);
        }
      } catch (e) {
        if (!ignore) setError('Unable to load premium gaming collection');
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    fetchData();
    return () => { ignore = true; };
  }, [fetchPopular, propSlides, limit]);

  const handleImageLoad = (slideIndex) => {
    setImageLoaded(prev => ({ ...prev, [slideIndex]: true }));
  };

  const handleYouTubeClick = (youtubeUrl) => {
    if (youtubeUrl) {
      window.open(youtubeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const currentSlide = derivedSlides[index] || {};

  return (
    <div className="relative w-full bg-[#0f0f0f]">
      {/* Main Hero Section */}
      <div className="relative h-[650px] overflow-hidden">
        {/* Background Images */}
        <div className="absolute inset-0">
          {derivedSlides.map((slide, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                i === index ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {slide.backgroundImage ? (
                <img
                  src={slide.backgroundImage}
                  alt=""
                  className="w-full h-full object-cover scale-105"
                  onLoad={() => handleImageLoad(i)}
                />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${slide.fallbackColor || 'from-slate-900 to-black'}`} />
              )}
              {/* Epic-style gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Content */}
              <div className="lg:col-span-7">
                <div className="space-y-6">
                  {/* Premium Badge */}
                  {currentSlide.rating && currentSlide.rating > 4.5 && (
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-full px-4 py-2">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                      <span className="text-yellow-300 text-sm font-semibold uppercase tracking-wide">
                        Editor's Choice
                      </span>
                    </div>
                  )}
                  
                  {/* Title */}
                  <div className="space-y-2">
                    <h1 className="text-4xl lg:text-6xl font-black text-white leading-tight tracking-tight">
                      {currentSlide.heading}
                    </h1>
                  </div>
                  
                  {/* Description */}
                  <div className="max-w-2xl">
                    <p className="text-lg text-gray-200 leading-relaxed font-light">
                      {currentSlide.subheading}
                    </p>
                  </div>

                  {/* Genres */}
                  {currentSlide.genres && currentSlide.genres.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {currentSlide.genres.map((genre, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 text-sm text-gray-200 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg font-medium uppercase tracking-wide"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Price Section */}
                  <div className="flex items-center gap-4">
                    {currentSlide.discount && (
                      <div className="bg-[#0078f2] text-white px-3 py-1 text-base font-bold rounded-md shadow-lg">
                        -{currentSlide.discount}%
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      {currentSlide.originalPrice && (
                        <span className="text-gray-400 line-through text-lg font-medium">
                          {currentSlide.originalPrice}
                        </span>
                      )}
                      <span className="text-white font-black text-2xl">
                        {currentSlide.price || 'FREE'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button className="flex items-center justify-center gap-3 bg-[#0078f2] hover:bg-[#0066cc] text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-xl text-base">
                      <ShoppingCart size={18} />
                      {currentSlide.price === 'FREE' || currentSlide.price?.includes('FREE') ? 'Claim Now' : 'Purchase'}
                    </button>
                    <button className="flex items-center justify-center gap-3 bg-transparent border-2 border-gray-500 hover:border-white hover:bg-white/10 text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 text-base">
                      <Heart size={18} />
                      Add to Wishlist
                    </button>
                    {currentSlide.youtubeUrl && (
                      <button 
                        onClick={() => handleYouTubeClick(currentSlide.youtubeUrl)}
                        className="flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-xl text-base"
                      >
                        <Youtube size={18} />
                        Watch Trailer
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Thumbnail Preview */}
              <div className="lg:col-span-5 flex justify-end">
                <div className="w-full max-w-lg">
                  {currentSlide.backgroundImage && (
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                      <img
                        src={currentSlide.backgroundImage}
                        alt={currentSlide.heading}
                        className="w-full h-80 object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      <button 
                        onClick={() => handleYouTubeClick(currentSlide.youtubeUrl)}
                        className="absolute inset-0 flex items-center justify-center group cursor-pointer"
                      >
                        <div className="w-20 h-20 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:bg-black/80 transition-all duration-300 transform group-hover:scale-110 border border-white/20">
                          <Play size={32} className="text-white ml-2" />
                        </div>
                      </button>
                      {/* Video indicator */}
                      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2">
                        <Youtube size={16} className="text-red-500" />
                        <span className="text-white text-sm font-medium">Trailer</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        {count > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-8 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-black/40 hover:bg-black/70 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-white transition-all duration-200 transform hover:scale-110"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={next}
              className="absolute right-8 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-black/40 hover:bg-black/70 backdrop-blur-sm border border-white/20 rounded-full flex items-center justify-center text-white transition-all duration-200 transform hover:scale-110"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>

      {/* Bottom Carousel Strip */}
      {count > 1 && (
        <div 
          className="bg-[#121212] border-t border-gray-800 p-8"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex gap-6 overflow-x-auto scrollbar-hide pb-2">
              {derivedSlides.map((slide, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`flex-shrink-0 relative group ${
                    i === index ? 'ring-3 ring-[#0078f2]' : ''
                  } rounded-xl overflow-hidden transition-all duration-300 transform hover:scale-105`}
                >
                  <div className="w-40 h-24 relative">
                    {slide.backgroundImage ? (
                      <img
                        src={slide.backgroundImage}
                        alt={slide.heading}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${slide.fallbackColor || 'from-gray-800 to-gray-900'}`} />
                    )}
                    <div className={`absolute inset-0 bg-black transition-opacity duration-200 ${
                      i === index ? 'opacity-0' : 'opacity-50 group-hover:opacity-30'
                    }`} />
                    {i === index && (
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0078f2]/30 to-transparent" />
                    )}
                    {/* Play indicator for thumbnails */}
                    <div className="absolute top-2 right-2">
                      <Youtube size={12} className="text-white/80" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <h4 className="text-white text-sm font-bold truncate">
                      {slide.heading}
                    </h4>
                    <p className="text-gray-300 text-xs truncate">
                      {slide.price}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-30 bg-[#0f0f0f]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0078f2] mx-auto mb-6"></div>
            <p className="text-gray-300 text-lg font-medium">Curating Premium Collection...</p>
            <p className="text-gray-500 text-sm mt-2">Loading exceptional gaming experiences</p>
          </div>
        </div>
      )}

      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default HeroCarousel;