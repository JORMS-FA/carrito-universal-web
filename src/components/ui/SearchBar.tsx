import { useState, useEffect, useRef } from 'react';
import { useFilterStore } from '../../lib/stores/filterStore';

export default function SearchBar() {
  const setSearchQuery = useFilterStore((s) => s.setSearchQuery);
  const [local, setLocal] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearchQuery(local), 300);
    return () => clearTimeout(timer.current);
  }, [local, setSearchQuery]);

  return (
    <div className="relative">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none"
        style={{ color: 'var(--oneui-text-secondary)' }}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Buscar productos..."
        className="w-full text-sm rounded-xl pl-9 pr-3 py-2 outline-none transition-colors"
        style={{
          background: 'var(--oneui-surface)',
          color: 'var(--oneui-text-primary)',
          border: '1px solid var(--oneui-border)',
        }}
      />
    </div>
  );
}
