import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../service/product.service.js';
import { useToast } from '../components/Toast.jsx';
import ImageUploader from '../components/ImageUploader.jsx';

const CATEGORIES = [
  'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Desserts',
  'Beverages', 'Main Course', 'Starters', 'Biryani', 'Thali',
];

const EMPTY = {
  title: '', description: '', price: '', prep_time: '',
  category: '', is_available: true,
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY);
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [errors, setErrors] = useState({});

  // Load existing product for edit mode
  useEffect(() => {
    if (!isEdit) return;
    setFetching(true);
    productService.getById(id)
      .then((res) => {
        const p = res.data.data.product;
        setForm({
          title: p.title,
          description: p.description,
          price: p.price,
          prep_time: p.prep_time,
          category: p.category,
          is_available: p.is_available,
        });
        setExistingImages(p.product_images || []);
      })
      .catch(() => toast('Failed to load product', 'error'))
      .finally(() => setFetching(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim() || form.description.length < 10) e.description = 'Description must be at least 10 characters';
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0) e.price = 'Enter a valid price';
    if (!form.prep_time || isNaN(form.prep_time) || Number(form.prep_time) <= 0) e.prep_time = 'Enter valid prep time';
    if (!form.category) e.category = 'Select a category';
    if (!isEdit && newImages.length === 0) e.images = 'At least 1 image is required';
    if (isEdit && existingImages.length + newImages.length === 0) e.images = 'At least 1 image is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      newImages.forEach((img) => formData.append('images', img.file));

      if (isEdit) {
        await productService.update(id, formData);
        toast('Product updated successfully!', 'success');
      } else {
        await productService.create(formData);
        toast('Product created successfully!', 'success');
        setForm(EMPTY);
        setNewImages([]);
      }

      navigate('/dashboard/products');
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExisting = async (imageId) => {
    try {
      await productService.deleteImage(id, imageId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
      toast('Image deleted', 'success');
    } catch {
      toast('Failed to delete image', 'error');
    }
  };

  if (fetching) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <div className="flex flex-col gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white/5 animate-pulse rounded-xl h-12" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-7">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
        >
          ←
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-slate-500 text-sm font-body mt-0.5">
            {isEdit ? 'Update dish details and images' : 'Create a new dish for your menu'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Title */}
        <div>
          <label className="label">Dish Name *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Butter Chicken Masala"
            className={`input ${errors.title ? 'border-red-500/50 focus:ring-red-500/50' : ''}`}
          />
          {errors.title && <p className="text-red-400 text-xs mt-1.5 font-body">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe the dish — ingredients, taste, style..."
            className={`input resize-none ${errors.description ? 'border-red-500/50' : ''}`}
          />
          <div className="flex justify-between mt-1">
            {errors.description && <p className="text-red-400 text-xs font-body">{errors.description}</p>}
            <p className="text-slate-600 text-xs font-mono ml-auto">{form.description.length} chars</p>
          </div>
        </div>

        {/* Price + Prep Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Price (₹) *</label>
            <input
              name="price"
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="e.g. 299"
              className={`input ${errors.price ? 'border-red-500/50' : ''}`}
            />
            {errors.price && <p className="text-red-400 text-xs mt-1.5 font-body">{errors.price}</p>}
          </div>
          <div>
            <label className="label">Prep Time (min) *</label>
            <input
              name="prep_time"
              type="number"
              min="1"
              max="300"
              value={form.prep_time}
              onChange={handleChange}
              placeholder="e.g. 25"
              className={`input ${errors.prep_time ? 'border-red-500/50' : ''}`}
            />
            {errors.prep_time && <p className="text-red-400 text-xs mt-1.5 font-body">{errors.prep_time}</p>}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label">Category *</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className={`input ${errors.category ? 'border-red-500/50' : ''}`}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.category && <p className="text-red-400 text-xs mt-1.5 font-body">{errors.category}</p>}
        </div>

        {/* Availability */}
        <div className="flex items-center justify-between card px-5 py-4">
          <div>
            <p className="font-display text-sm font-medium text-slate-200">Available on Menu</p>
            <p className="font-body text-xs text-slate-500 mt-0.5">Customers can see and order this dish</p>
          </div>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, is_available: !f.is_available }))}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              form.is_available ? 'bg-brand-600' : 'bg-white/10'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                form.is_available ? 'left-6' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Images */}
        <div>
          <label className="label">Product Images *</label>
          <ImageUploader
            value={newImages}
            onChange={setNewImages}
            existingImages={isEdit ? existingImages : []}
            onDeleteExisting={isEdit ? handleDeleteExisting : undefined}
          />
          {errors.images && (
            <p className="text-red-400 text-xs mt-1.5 font-body">{errors.images}</p>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 justify-center !py-3 text-base"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <SpinnerIcon />
                {isEdit ? 'Saving...' : 'Creating...'}
              </span>
            ) : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-ghost !py-3 !px-5"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
