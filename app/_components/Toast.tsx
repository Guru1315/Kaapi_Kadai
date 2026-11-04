'use client';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Kind = 'ok' | 'err';
type Chit = { id: number; text: string; kind: Kind };
const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {});

// Little paper chits that slide in from the corner, like a bill torn off a spike.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [chits, setChits] = useState<Chit[]>([]);
  const toast = useCallback((text: string, kind: Kind = 'ok') => {
    const id = Date.now() + Math.random();
    setChits((c) => [...c.slice(-2), { id, text, kind }]);
    setTimeout(() => setChits((c) => c.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="chits" role="status" aria-live="polite">
        {chits.map((c) => (
          <div key={c.id} className={`chit chit-${c.kind}`}>{c.text}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
