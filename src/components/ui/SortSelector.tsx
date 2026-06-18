import { useFilterStore } from '../../lib/stores/filterStore';

const options = [
  { value: 'created_at', label: 'Fecha (reciente)' },
  { value: 'price_asc', label: 'Precio \u2191' },
  { value: 'price_desc', label: 'Precio \u2193' },
  { value: 'score', label: 'Puntaje IA' },
  { value: 'title', label: 'Nombre A-Z' },
];

export default function SortSelector() {
  const sortBy = useFilterStore((s) => s.sortBy);
  const setSortBy = useFilterStore((s) => s.setSortBy);

  return (
    <select
      value={sortBy}
      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
      className="text-sm rounded-xl px-3 py-2 outline-none cursor-pointer"
      style={{
        background: 'var(--oneui-surface)',
        color: 'var(--oneui-text-primary)',
        border: '1px solid var(--oneui-border)',
      }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
