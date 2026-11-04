import { rs } from '@/lib/format';

// Seven days of sales as hand-inked bars that grow in when the page opens.
export default function RevenueChart({ data }: { data: { day: string; total: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  const W = 560, H = 200, pad = 28, bw = (W - pad * 2) / Math.max(1, data.length);
  return (
    <svg viewBox={`0 0 ${W} ${H + 34}`} className="chart" role="img" aria-label={`Sales for the last 7 days. Highest ${rs(max)}.`}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad} x2={W - pad} y1={H - (H - 20) * f} y2={H - (H - 20) * f} className="chart-grid" />
      ))}
      {data.map((d, i) => {
        const h = ((H - 20) * d.total) / max;
        const x = pad + i * bw + bw * 0.18;
        const label = new Date(d.day + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short' });
        return (
          <g key={d.day} className="chart-bar" style={{ ['--i' as string]: i }}>
            <title>{`${label}: ${rs(d.total)}`}</title>
            <rect x={x} y={H - h} width={bw * 0.64} height={Math.max(h, 1)} rx="3" />
            {d.total > 0 && <text x={x + bw * 0.32} y={H - h - 6} textAnchor="middle" className="chart-val">{rs(d.total)}</text>}
            <text x={x + bw * 0.32} y={H + 20} textAnchor="middle" className="chart-day">{label}</text>
          </g>
        );
      })}
      <line x1={pad} x2={W - pad} y1={H} y2={H} className="chart-axis" />
    </svg>
  );
}
