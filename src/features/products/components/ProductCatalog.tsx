import { useProducts } from '../hooks/useProducts';
import { ProductCard } from './ProductCard';
import '../products.css';

export function ProductCatalog() {
  const { state, retry } = useProducts();
  return (
    <section aria-labelledby="catalog-heading">
      <h2 id="catalog-heading">Product Catalog</h2>
      {state.status === 'loading' && <p role="status" className="catalog-state">Loading products...</p>}
      {state.status === 'empty' && <p role="status" className="catalog-state">No products available.</p>}
      {state.status === 'error' && (
        <div className="catalog-state">
          <p role="alert">{state.message}</p>
          <button type="button" onClick={retry}>Retry</button>
        </div>
      )}
      {state.status === 'success' && (
        <ul className="product-grid" aria-label="Products">
          {state.products.map((product) => (
            <li key={product.id}><ProductCard product={product} /></li>
          ))}
        </ul>
      )}
    </section>
  );
}
