import { useState, useEffect, useCallback } from 'react';
import { productService } from '../service/product.service.js';

// ── useDebounce ───────────────────────────────────────────────
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// ── useProducts ───────────────────────────────────────────────
export function useProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productService.getAll(params);
      setProducts(res.data.data.products);
      setPagination(res.data.data.pagination);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { products, pagination, loading, error, refetch: fetch };
}

// ── useProduct (single) ───────────────────────────────────────
export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productService.getById(id)
      .then((res) => setProduct(res.data.data.product))
      .catch((e) => setError(e.response?.data?.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  return { product, loading, error };
}

// ── useCategories ─────────────────────────────────────────────
export function useCategories() {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    productService.getCategories()
      .then((res) => setCategories(res.data.data.categories))
      .catch(() => {});
  }, []);
  return categories;
}

// ── useLazyImage ──────────────────────────────────────────────
export function useLazyImage() {
  const onLoad = (e) => e.target.classList.add('loaded');
  const onError = (e) => {
    e.target.src = 'https://placehold.co/400x300/f3f4f6/9ca3af?text=No+Image';
    e.target.classList.add('loaded');
  };
  return { onLoad, onError };
}
