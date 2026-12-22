import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getDiscountedPrice } from '../utils/format';
import { ProductCard } from './ProductCard';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'newest' | 'best_sellers';

export function CatalogPage() {
  const {
    state,
    catalogCategory,
    setCatalogCategory,
    catalogSearch,
    setCatalogSearch,
  } = useStore();

  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const activeCategories = state.categories.filter((c) => c.isActive);

  const filteredProducts = useMemo(() => {
    const query = catalogSearch.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (p.approvalStatus !== 'approved') return false;
      if (catalogCategory !== 'all' && p.categorySlug !== catalogCategory) return false;
      if (query) {
        const match =
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.sellerStoreName.toLowerCase().includes(query);
        if (!match) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price_asc':
        sorted.sort(
          (a, b) =>
            getDiscountedPrice(a.pricePkr, a.discountPercent) -
            getDiscountedPrice(b.pricePkr, b.discountPercent)
        );
        break;
      case 'price_desc':
        sorted.sort(
          (a, b) =>
            getDiscountedPrice(b.pricePkr, b.discountPercent) -
            getDiscountedPrice(a.pricePkr, a.discountPercent)
        );
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.createdAt.localeCompare(a.createdAt));
        break;
      case 'best_sellers':
        sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.salesCount - a.salesCount);
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.ratingAvg * 10 + b.salesCount - (a.ratingAvg * 10 + a.salesCount));
        break;
    }
    return sorted;
  }, [state.products, catalogCategory, catalogSearch, sortBy]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Shop</h1>
          <p className="mt-1 text-sm text-muted">
            UC codes, Royale Pass vouchers, gift cards and gear. All prices in PKR.
          </p>
        </div>
        <span className="font-mono text-xs text-muted tabular-nums">
          Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            placeholder="Search products, sellers, or vouchers..."
            className="h-10 w-full rounded-lg border border-line bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-muted shrink-0" />
          <label htmlFor="catalog-sort" className="text-xs text-muted whitespace-nowrap">
            Sort by:
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="popular">Most Popular</option>
            <option value="best_sellers">Best Sellers</option>
            <option value="newest">New Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCatalogCategory('all')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
            catalogCategory === 'all'
              ? 'bg-accent text-on-accent hover:bg-accent-strong '
              : 'border border-line bg-surface text-ink hover:text-ink'
          }`}
        >
          All Categories
        </button>
        {activeCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCatalogCategory(cat.slug)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              catalogCategory === cat.slug
                ? 'bg-accent text-on-accent hover:bg-accent-strong '
                : 'border border-line bg-surface text-ink hover:text-ink'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-lg border border-line bg-surface p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">No matching products found</p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search query or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCatalogCategory('all');
              setCatalogSearch('');
            }}
            className="mt-4 rounded-lg bg-accent text-on-accent px-5 py-2 text-xs font-semibold hover:bg-accent-strong cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <div key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
