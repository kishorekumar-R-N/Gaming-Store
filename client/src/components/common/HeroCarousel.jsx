import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const defaultSlides = [
  {
    heading: 'Discover Epic Adventures',
    subheading: 'Explore top-rated titles and hidden gems curated for you.',
    ctaText: 'Browse Games',
    ctaHref: '#browse',
    bg: 'linear-gradient(120deg, rgba(0,116,228,0.35), rgba(0,0,0,0.65)), url(https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1600&auto=format&fit=crop)'
  },
  {
    heading: 'New Releases Weekly',
    subheading: 'Stay ahead with the freshest launches and exclusives.',
    ctaText: 'See What’s New',
    ctaHref: '#new',
    bg: 'linear-gradient(120deg, rgba(88,28,135,0.35), rgba(0,0,0,0.65)), url(https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=1600&auto=format&fit=crop)'
  },
  {
    heading: 'Build Your Collection',
    subheading: 'Great deals, wishlist, and personalized recommendations.',
    ctaText: 'View Deals',
    ctaHref: '#deals',
    bg: 'linear-gradient(120deg, rgba(16,185,129,0.35), rgba(0,0,0,0.65)), url(https://images.unsplash.com/photo-1511512578047-7d5f9b7a8d66?q=80&w=1600&auto=format&fit=crop)'
  }
];

const HeroCarousel = ({ slides = defaultSlides, autoPlayMs = 5000 }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const trackRef = useRef(null);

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
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  return (
    <section className="hero-carousel" role="region" aria-label="Featured games">
      <div
        className="hc-track"
        ref={trackRef}
        style={{ transform: `translateX(-${index * 100}%)` }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {slides.map((s, i) => (
          <div
            key={i}
            className="hc-slide"
            style={{ backgroundImage: s.bg }}
            aria-hidden={i !== index}
          >
            <div className="hc-overlay" />
            <div className="hc-content">
              <h2 className="hc-title">{s.heading}</h2>
              <p className="hc-subtitle">{s.subheading}</p>
              <div className="hc-ctas">
                <a href={s.ctaHref} className="epic-button">{s.ctaText}</a>
                <a href="#learn" className="btn-secondary">Learn More</a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button className="hc-prev" aria-label="Previous" onClick={prev}>
            <ChevronLeft size={22} />
          </button>
          <button className="hc-next" aria-label="Next" onClick={next}>
            <ChevronRight size={22} />
          </button>
          <div className="hc-dots" role="tablist" aria-label="Slides">
            {slides.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                className={`hc-dot ${i === index ? 'is-active' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroCarousel;
