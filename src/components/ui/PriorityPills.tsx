import { useFilterStore } from '../../lib/stores/filterStore';

export default function PriorityPills() {
  const priorityFilter = useFilterStore((s) => s.priorityFilter);
  const setPriorityFilter = useFilterStore((s) => s.setPriorityFilter);

  const options = ['Todas', 'Alta', 'Media', 'Baja'];

  return (
    <div className="flex gap-2">
      {options.map((opt) => {
        const active = opt === 'Todas' ? priorityFilter === null : priorityFilter === opt;
        return (
          <button
            key={opt}
            onClick={() => setPriorityFilter(opt === 'Todas' ? null : opt)}
            className="text-sm font-medium px-3 py-1 rounded-full transition-all border"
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
