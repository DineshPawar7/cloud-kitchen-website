import api from '../apis/api.js';

export const productService = {
  getAll: (params) => api.get('/api/products', { params }),
  getById: (id) => api.get(`/api/products/${id}`),
  getCategories: () => api.get('/api/products/categories'),
};
