'use client';
import { useState } from 'react';

// Read-only stars, or a picker when onPick is given.
export default function Stars({ value, onPick, size = 16 }: { value: number; onPick?: (n: number) => void; size?: number }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span className={`stars ${onPick ? 'stars-pick' : ''}`} style={{ fontSize: size }} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onPick ? (
          <button
            key={n}
            type="button"
            className={n <= shown ? 'on' : ''}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onPick(n)}
          >★</button>
        ) : (
          <span key={n} className={n <= Math.round(shown) ? 'on' : ''}>★</span>
        ),
      )}
    </span>
  );
}
