import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/products';
import type { ProductsState } from '../types';

export function useProducts() {
  const [state, setState] = useState<ProductsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({ status: 'loading' });
    fetchProducts(controller.signal).then(
      (products) => {
        if (!active || controller.signal.aborted) return;
        setState(products.length ? { status: 'success', products } : { status: 'empty' });
      },
      () => {
        if (!active || controller.signal.aborted) return;
        setState({ status: 'error', message: 'Unable to load products. Please try again.' });
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  function retry() {
    setAttempt((previous) => previous + 1);
  }

  return { state, retry };
}
