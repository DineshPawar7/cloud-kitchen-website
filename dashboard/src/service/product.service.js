import api from '../apis/api.js';

export const productService = {
  getAll: (params) => api.get('/api/products', { params }),
  getById: (id) => api.get(`/api/products/${id}`),
  getCategories: () => api.get('/api/products/categories'),

  create: (formData) =>
    api.post('/api/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  update: (id, formData) =>
    api.put(`/api/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  delete: (id) => api.delete(`/api/products/${id}`),
  deleteImage: (productId, imageId) => api.delete(`/api/products/${productId}/images/${imageId}`),
  toggleAvailability: (id) => api.patch(`/api/products/${id}/availability`),
};
