interface URLInputProps {
  value: string;
  onChange: (url: string) => void;
  onExtract: () => void;
  loading: boolean;
}

export default function URLInput({ value, onChange, onExtract, loading }: URLInputProps) {
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      onChange(text);
    } catch {
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://ejemplo.com/producto"
            className="w-full px-4 py-2.5 pr-10 rounded-xl text-sm outline-none transition-all duration-200"
            style={{
              background: 'var(--oneui-surface-variant)',
              color: 'var(--oneui-text-primary)',
              border: '1px solid var(--oneui-border)',
            }}
          />
          <button
            type="button"
            onClick={handlePaste}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-[var(--oneui-surface)] transition-colors"
            style={{ color: 'var(--oneui-text-secondary)' }}
            aria-label="Pegar URL"
            title="Pegar URL"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </button>
        </div>
        <button
          type="button"
          onClick={onExtract}
          disabled={!value || loading}
          className="text-sm font-medium px-5 py-2.5 rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          style={{
            background: 'var(--oneui-primary)',
            color: 'white',
          }}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Extrayendo...
            </span>
          ) : (
            'Extraer con IA'
          )}
        </button>
      </div>
    </div>
  );
}
