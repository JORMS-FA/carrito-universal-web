const CATEGORIES = [
  "Electrónica", "Ropa", "Hogar", "Deportes", "Libros", "Juguetes",
  "Alimentos", "Belleza", "Salud", "Música", "Videojuegos", "Herramientas",
  "Jardín", "Mascotas", "Oficina", "Accesorios", "Otros",
];

interface CategoryChipsProps {
  selected: string;
  onChange: (category: string) => void;
}

export default function CategoryChips({ selected, onChange }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => {
        const isSelected = cat === selected;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className="text-sm px-3 py-1.5 rounded-full transition-all duration-200 font-medium"
            style={{
              background: isSelected ? 'var(--oneui-primary)' : 'transparent',
              color: isSelected ? 'white' : 'var(--oneui-text-secondary)',
              border: isSelected
                ? '1px solid var(--oneui-primary)'
                : '1px solid var(--oneui-border)',
            }}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
