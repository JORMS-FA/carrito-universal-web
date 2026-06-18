import { useFilterStore } from '../../lib/stores/filterStore';

export default function FilterChips() {
  const statusFilter = useFilterStore((s) => s.statusFilter);
  const setStatusFilter = useFilterStore((s) => s.setStatusFilter);

  const options = ['Todos', 'Por revisar', 'Prioritario', 'En espera', 'Comprado', 'Descartado'];

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {options.map((opt) => {
        const active = opt === 'Todos' ? statusFilter === null : statusFilter === opt;
        return (
          <button
            key={opt}
            onClick={() => setStatusFilter(opt === 'Todos' ? null : opt)}
            className="text-sm font-medium px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all border"
            style={{
              background: active ? 'var(--oneui-primary)' : 'transparent',
              color: active ? 'white' : 'var(--oneui-text-secondary)',
              borderColor: active ? 'var(--oneui-primary)' : 'var(--oneui-border)',
            }}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
