'use client';
import dynamic from 'next/dynamic';
import Art from './Art';

// three.js is big, so it loads after the page is already on screen.
const Tumbler3D = dynamic(() => import('./Tumbler3D'), {
  ssr: false,
  loading: () => (
    <div className="tumbler3d">
      <Art kind="davara" className="tumbler3d-fallback" />
    </div>
  ),
});

export default function Hero3D({ className }: { className?: string }) {
  return <Tumbler3D className={className} />;
}
