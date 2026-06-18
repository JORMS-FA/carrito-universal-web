import { useMemo, useEffect } from 'react';
import { useUIStore } from '../../lib/uiStore';
import { useProductStore } from '../../lib/stores/productStore';
import { useFilterStore } from '../../lib/stores/filterStore';
import StatsCards from '../ui/StatsCards';
import SearchBar from '../ui/SearchBar';
import FilterChips from '../ui/FilterChips';
import PriorityPills from '../ui/PriorityPills';
import SortSelector from '../ui/SortSelector';
import ProductCard from '../ui/ProductCard';

export default function Dashboard() {
  const user = useUIStore((s) => s.user);
  const { products, guestProducts, fetchProducts, loading } = useProductStore();
  const searchQuery = useFilterStore((s) => s.searchQuery);
  const statusFilter = useFilterStore((s) => s.statusFilter);
  const priorityFilter = useFilterStore((s) => s.priorityFilter);
  const sortBy = useFilterStore((s) => s.sortBy);

  useEffect(() => {
    if (user) {
      fetchProducts(user.id);
    }
  }, [user?.id]);

  const allProducts = user ? products : guestProducts;

  const filtered = useMemo(() => {
    let result = allProducts;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q),
      );
    }

    if (statusFilter) {
      result = result.filter((p) => p.status === statusFilter);
    }

    if (priorityFilter) {
      result = result.filter((p) => p.priority === priorityFilter);
    }

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'score':
          return (b.score ?? 0) - (a.score ?? 0);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'created_at':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
  }, [allProducts, searchQuery, statusFilter, priorityFilter, sortBy]);

  const isInitialLoad = loading && allProducts.length === 0;
  const hasNoProducts = !loading && allProducts.length === 0;
  const hasNoResults = !loading && allProducts.length > 0 && filtered.length === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
            Productos
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
            {loading
              ? 'Cargando...'
              : `${filtered.length} de ${allProducts.length} producto${allProducts.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <a
          href="/productos/nuevo"
          className="text-sm font-medium px-5 py-2.5 rounded-full transition-all hover:opacity-90 no-underline text-center"
          style={{ background: 'var(--oneui-primary)', color: 'white' }}
        >
          + Nuevo producto
        </a>
      </div>

      <StatsCards products={filtered} />

      <div className="space-y-3">
        <SearchBar />
        <div className="flex flex-wrap items-center gap-3">
          <FilterChips />
          <div className="ml-auto flex items-center gap-3">
            <PriorityPills />
            <SortSelector />
          </div>
        </div>
      </div>

      {isInitialLoad && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl overflow-hidden animate-pulse"
              style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
            >
              <div className="aspect-[4/3]" style={{ background: 'var(--oneui-surface-variant)' }} />
              <div className="p-4 space-y-3">
                <div className="h-4 rounded w-3/4" style={{ background: 'var(--oneui-surface-variant)' }} />
                <div className="h-3 rounded w-1/2" style={{ background: 'var(--oneui-surface-variant)' }} />
                <div className="h-6 rounded w-1/3" style={{ background: 'var(--oneui-surface-variant)' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {hasNoProducts && (
        <div
          className="rounded-2xl p-8 text-center"
          style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
        >
          <div className="text-4xl mb-4">{'\uD83D\uDCE6'}</div>
          <p className="font-medium m-0" style={{ color: 'var(--oneui-text-primary)' }}>
            No hay productos aun
          </p>
          <p className="text-sm mt-1 mb-4" style={{ color: 'var(--oneui-text-secondary)' }}>
            Agrega tu primer producto para empezar
          </p>
          <a
            href="/productos/nuevo"
            className="text-sm font-medium px-5 py-2.5 rounded-full transition-all hover:opacity-90 no-underline inline-block"
            style={{ background: 'var(--oneui-primary)', color: 'white' }}
          >
            + Nuevo producto
          </a>
        </div>
      )}

      {hasNoResults && (
        <div
          className="rounded-2xl p-8 text-center"
          style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
        >
          <div className="text-4xl mb-4">{'\uD83D\uDD0D'}</div>
          <p className="font-medium m-0" style={{ color: 'var(--oneui-text-primary)' }}>
            Sin resultados
          </p>
          <p className="text-sm mt-1" style={{ color: 'var(--oneui-text-secondary)' }}>
            Intenta con otros filtros o busqueda
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
