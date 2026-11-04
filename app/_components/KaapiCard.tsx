import type { CSSProperties } from 'react';
import { Cup } from './Icons';

// Loyalty punch card: one stamp for every 10 points, ten stamps fill the card.
export default function KaapiCard({ points, name }: { points: number; name: string }) {
  const stamps = Math.floor(points / 10) % 10;
  const cards = Math.floor(points / 100);
  return (
    <div className="kaapi-card-wrap">
      <div className="kaapi-card">
        <div className="kc-head">
          <b>KAAPI CLUB</b>
          <span>காப்பி கிளப் · Member card</span>
        </div>
        <div className="kc-stamps">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={`kc-slot ${i < stamps ? 'on' : ''}`} style={{ '--i': i } as CSSProperties}>
              {i < stamps ? <Cup /> : i + 1}
            </span>
          ))}
        </div>
        <div className="kc-foot">
          <span className="kc-name">{name}</span>
          <span className="kc-points"><b>{points}</b> pts</span>
        </div>
      </div>
      <p className="small muted">
        Earn 1 point for every ₹10. {cards > 0 ? `You have filled ${cards} card${cards > 1 ? 's' : ''} already!` : `${10 - stamps} more stamps to fill this card.`}
      </p>
    </div>
  );
}
