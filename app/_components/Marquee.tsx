const ITEMS = [
  'Fresh decoction every 30 minutes',
  'சுடச்சுட டிகிரி காபி',
  'Free delivery on bills above ₹499',
  '★ Use MADRAS83 for 15% off',
  'Peaberry · Plantation A · Chicory 80:20',
  'காலை 6 மணி முதல்',
  'Earn 1 Kaapi Point for every ₹10',
];

// The scrolling ticker at the very top, like the news strip on a 1980s Doordarshan bulletin.
export default function Marquee() {
  const row = ITEMS.map((t, i) => <span key={i}>{t}</span>);
  return (
    <div className="ticker" aria-label="Shop announcements">
      <div className="ticker-track" aria-hidden="true">
        {row}
        {row}
      </div>
      <span className="sr-only">{ITEMS.join('. ')}</span>
    </div>
  );
}
