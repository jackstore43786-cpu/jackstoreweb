import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/marketplace';
import { formatPkr, getDiscountedPrice, ucInTitle } from '../utils/format';
import { AddButton } from './Detail';
import { ProductImage } from './ProductImage';
import { Tilt } from './Elite';

interface ProductCardProps {
  product: Product;
}

export function ProductCard(props: ProductCardProps & { key?: string }) {
  return (
    <Tilt>
      <Card {...props} />
    </Tilt>
  );
}

function Card({ product }: ProductCardProps) {
  const { state, addToCart, toggleSavedProduct, savedProductIds, setSelectedProductId } =
    useStore();

  const category = state.categories.find((c) => c.slug === product.categorySlug);
  const finalPrice = getDiscountedPrice(product.pricePkr, product.discountPercent);
  const isSaved = savedProductIds.includes(product.id);
  const inStock = product.stock > 0;

  const uc = product.categorySlug === 'pubg-uc-gift-cards' ? ucInTitle(product.title) : 0;
  const rate = (p: Product) => getDiscountedPrice(p.pricePkr, p.discountPercent) / ucInTitle(p.title);
  const isBestValue =
    uc > 0 &&
    state.products.every(
      (p) =>
        p.categorySlug !== 'pubg-uc-gift-cards' ||
        p.approvalStatus !== 'approved' ||
        !ucInTitle(p.title) ||
        rate(product) <= rate(p)
    );
  const lowStock = inStock && product.stock <= 20;

  return (
    <article className="lift group flex h-full min-w-0 flex-col overflow-hidden border border-line bg-surface cut">
      <div className="relative">
        {isBestValue && (
          <span className="bg-sunset pointer-events-none absolute left-0 top-4 z-10 px-3 py-1 text-xs font-bold text-[#1c0d05]">
            Best value per UC
          </span>
        )}
        <button
          type="button"
          onClick={() => setSelectedProductId(product.id)}
          aria-label={`View ${product.title}`}
          className="block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-white"
        >
          <ProductImage src={product.imageUrl} alt={product.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
        </button>
        <button
          type="button"
          onClick={() => toggleSavedProduct(product.id)}
          aria-label={isSaved ? 'Remove from saved' : 'Save product'}
          aria-pressed={isSaved}
          className="absolute right-2 top-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-line bg-surface text-ink"
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-accent text-accent' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-sm text-muted">{category?.name ?? 'Digital'}</p>
        <h3 className="mt-1 text-xl font-semibold leading-tight">
          <button
            type="button"
            onClick={() => setSelectedProductId(product.id)}
            className="cursor-pointer text-left hover:text-accent"
          >
            {product.title}
          </button>
        </h3>

        <div className="mt-auto pt-4">
          {uc > 0 && (
            <p className="text-xs text-muted tabular-nums">{formatPkr((finalPrice / uc) * 100)} per 100 UC</p>
          )}
          {lowStock && <p className="text-xs font-semibold text-warn">Only {product.stock} left</p>}
          <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="text-lg font-bold">{product.priceRangeLabel ?? formatPkr(finalPrice)}</span>
            {!product.priceRangeLabel && product.discountPercent > 0 && (
              <span className="text-sm text-muted line-through">{formatPkr(product.pricePkr)}</span>
            )}
          </p>
          <AddButton
            disabled={!inStock}
            onAdd={() => addToCart(product.id, 1, false)}
            label={inStock ? 'Add to cart' : 'Out of stock'}
            className="btn btn-quiet mt-3 w-full"
          />
        </div>
      </div>
    </article>
  );
}
