'use client';

import { useState } from 'react';

interface Story {
  name: string;
  initials: string;
  since: string;
  rating: string;
  quote: string;
}

const stories: Story[] = [
  {
    name: 'Meera Krishnan',
    initials: 'MK',
    since: 'Vichaar writer since 2024',
    rating: '5.0',
    quote:
      'Vichaar made me realize that writing a newsletter can feel calm again—readers get my Sunday letter on time without fighting algorithms.',
  },
  {
    name: 'Rohan Deshmukh',
    initials: 'RD',
    since: 'Vichaar writer since 2025',
    rating: '5.0',
    quote:
      'Morning and evening delivery slots in IST changed our open rates overnight. Our Hindi and English editions live cleanly side by side.',
  },
  {
    name: 'Ananya Sen',
    initials: 'AS',
    since: 'Vichaar reader & member',
    rating: '5.0',
    quote:
      'No popups, no noise. I pick my reading slot once, save my favourite quotes as cards, and support the writers I actually read.',
  },
];

export function TestimonialsCarousel() {
  const [active, setActive] = useState(0);
  const current = stories[active] ?? stories[0]!;

  function prev() {
    setActive((index) => (index - 1 + stories.length) % stories.length);
  }

  function next() {
    setActive((index) => (index + 1) % stories.length);
  }

  return (
    <div className="v-carousel-wrap">
      <div className="v-carousel-stack">
        <div className="v-stack-card v-stack-back-2" aria-hidden="true" />
        <div className="v-stack-card v-stack-back-1" aria-hidden="true" />

        <article className="v-testimonial-card" aria-live="polite">
          <div className="v-testimonial-head">
            <div className="v-avatar" aria-hidden="true">
              {current.initials}
            </div>
            <div>
              <h3>{current.name}</h3>
              <p>{current.since}</p>
            </div>
          </div>

          <div className="v-rating-row" aria-label={`Rated ${current.rating} out of 5`}>
            <span className="v-stars" aria-hidden="true">
              ★★★★★
            </span>
            <span className="v-rating-num">{current.rating}</span>
          </div>

          <blockquote>&ldquo;{current.quote}&rdquo;</blockquote>

          <div className="v-carousel-arrows">
            <button type="button" onClick={prev} aria-label="Previous story">
              ←
            </button>
            <button type="button" onClick={next} aria-label="Next story">
              →
            </button>
          </div>
        </article>
      </div>

      <div className="v-dots" role="tablist" aria-label="Story pagination">
        {stories.map((story, index) => (
          <button
            key={story.name}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={`Show story from ${story.name}`}
            className={index === active ? 'v-dot active' : 'v-dot'}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </div>
  );
}
