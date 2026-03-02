import { v4 as uuidv4 } from 'uuid';
import supabase from '../config/supabase.js';
import { MAX_FILES } from '../config/multer.js';
import { successResponse, errorResponse } from '../config/response.js';

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'product-images';

// ── Helper: upload buffer to Supabase Storage ─────────────────
const uploadImageToStorage = async (file) => {
  const ext = file.mimetype.split('/')[1];
  const filename = `${uuidv4()}.${ext}`;
  const path = `products/${filename}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) throw new Error(`Image upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
};

// ── Helper: delete image from Storage ────────────────────────
const deleteImageFromStorage = async (imageUrl) => {
  try {
    // Extract path from public URL
    const urlParts = imageUrl.split(`/${BUCKET}/`);
    if (urlParts.length < 2) return;
    const path = urlParts[1];
    await supabase.storage.from(BUCKET).remove([path]);
  } catch (err) {
    console.warn('Image deletion warning:', err.message);
  }
};

// ── GET /api/products ─────────────────────────────────────────
export const getProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12, available } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = supabase
      .from('products')
      .select(`
        id, title, description, price, prep_time, category,
        is_available, created_at,
        product_images (id, image_url)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (category) query = query.eq('category', category);
    if (available !== undefined) query = query.eq('is_available', available === 'true');
    if (search) query = query.ilike('title', `%${search}%`);

    const { data, error, count } = await query;
    if (error) throw error;

    return successResponse(res, 'Products fetched.', {
      products: data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('GetProducts error:', err);
    return errorResponse(res, 'Failed to fetch products.');
  }
};

// ── GET /api/products/:id ─────────────────────────────────────
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('products')
      .select(`
        id, title, description, price, prep_time, category,
        is_available, created_at, created_by,
        product_images (id, image_url)
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      return errorResponse(res, 'Product not found.', 404);
    }

    return successResponse(res, 'Product fetched.', { product: data });
  } catch (err) {
    console.error('GetProductById error:', err);
    return errorResponse(res, 'Failed to fetch product.');
  }
};

// ── GET /api/products/categories ─────────────────────────────
export const getCategories = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .eq('is_available', true);

    if (error) throw error;

    const categories = [...new Set(data.map((p) => p.category))];
    return successResponse(res, 'Categories fetched.', { categories });
  } catch (err) {
    console.error('GetCategories error:', err);
    return errorResponse(res, 'Failed to fetch categories.');
  }
};

// ── POST /api/products (Owner only) ──────────────────────────
export const createProduct = async (req, res) => {
  try {
    const { title, description, price, prep_time, category, is_available } = req.body;
    const files = req.files || [];

    if (files.length === 0) {
      return errorResponse(res, 'At least 1 image is required.', 400);
    }

    if (files.length > MAX_FILES) {
      return errorResponse(res, `Maximum ${MAX_FILES} images allowed.`, 400);
    }

    // Create product first
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        title,
        description,
        price: parseFloat(price),
        prep_time: parseInt(prep_time),
        category,
        is_available: is_available !== undefined ? is_available : true,
        created_by: req.user.id,
      })
      .select()
      .single();

    if (productError) throw productError;

    // Upload images to Supabase Storage
    const imageUrls = await Promise.all(files.map(uploadImageToStorage));

    // Save image URLs to product_images table
    const imageRecords = imageUrls.map((url) => ({
      product_id: product.id,
      image_url: url,
    }));

    const { data: images, error: imageError } = await supabase
      .from('product_images')
      .insert(imageRecords)
      .select();

    if (imageError) {
      // Rollback: delete product and uploaded images
      await supabase.from('products').delete().eq('id', product.id);
      await Promise.all(imageUrls.map(deleteImageFromStorage));
      throw imageError;
    }

    return successResponse(
      res,
      'Product created successfully.',
      { product: { ...product, product_images: images } },
      201
    );
  } catch (err) {
    console.error('CreateProduct error:', err);
    return errorResponse(res, 'Failed to create product.');
  }
};

// ── PUT /api/products/:id (Owner only) ───────────────────────
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const files = req.files || [];

    // Verify product exists and belongs to this owner
    const { data: existing, error: fetchError } = await supabase
      .from('products')
      .select('id, created_by, product_images(id, image_url)')
      .eq('id', id)
      .single();

    if (fetchError || !existing) {
      return errorResponse(res, 'Product not found.', 404);
    }

    if (existing.created_by !== req.user.id) {
      return errorResponse(res, 'Unauthorized. You can only edit your own products.', 403);
    }

    // Check image limit
    const currentImageCount = existing.product_images?.length || 0;
    if (files.length + currentImageCount > MAX_FILES) {
      return errorResponse(
        res,
        `Cannot add more images. Max ${MAX_FILES} images allowed. Currently has ${currentImageCount}.`,
        400
      );
    }

    // Update product fields
    const updateData = {};
    const allowed = ['title', 'description', 'price', 'prep_time', 'category', 'is_available'];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updateData[key] = req.body[key];
    });
    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.prep_time) updateData.prep_time = parseInt(updateData.prep_time);

    const { data: product, error: updateError } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Upload new images if any
    let newImages = [];
    if (files.length > 0) {
      const imageUrls = await Promise.all(files.map(uploadImageToStorage));
      const imageRecords = imageUrls.map((url) => ({ product_id: id, image_url: url }));
      const { data, error: imgErr } = await supabase
        .from('product_images')
        .insert(imageRecords)
        .select();
      if (imgErr) throw imgErr;
      newImages = data;
    }

    // Fetch all current images
    const { data: allImages } = await supabase
      .from('product_images')
      .select()
      .eq('product_id', id);

    return successResponse(res, 'Product updated successfully.', {
      product: { ...product, product_images: allImages },
    });
  } catch (err) {
    console.error('UpdateProduct error:', err);
    return errorResponse(res, 'Failed to update product.');
  }
};

// ── DELETE /api/products/:id/images/:imageId (Owner only) ────
export const deleteProductImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;

    const { data: image, error } = await supabase
      .from('product_images')
      .select()
      .eq('id', imageId)
      .eq('product_id', id)
      .single();

    if (error || !image) {
      return errorResponse(res, 'Image not found.', 404);
    }

    // Verify ownership
    const { data: product } = await supabase
      .from('products')
      .select('created_by')
      .eq('id', id)
      .single();

    if (product?.created_by !== req.user.id) {
      return errorResponse(res, 'Unauthorized.', 403);
    }

    // Delete from storage and DB
    await deleteImageFromStorage(image.image_url);
    await supabase.from('product_images').delete().eq('id', imageId);

    return successResponse(res, 'Image deleted successfully.');
  } catch (err) {
    console.error('DeleteProductImage error:', err);
    return errorResponse(res, 'Failed to delete image.');
  }
};

// ── DELETE /api/products/:id (Owner only) ────────────────────
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: product, error } = await supabase
      .from('products')
      .select('id, created_by, product_images(image_url)')
      .eq('id', id)
      .single();

    if (error || !product) {
      return errorResponse(res, 'Product not found.', 404);
    }

    if (product.created_by !== req.user.id) {
      return errorResponse(res, 'Unauthorized. You can only delete your own products.', 403);
    }

    // Delete all images from storage
    await Promise.all(product.product_images.map((img) => deleteImageFromStorage(img.image_url)));

    // Delete from DB (product_images cascade delete via FK)
    await supabase.from('products').delete().eq('id', id);

    return successResponse(res, 'Product deleted successfully.');
  } catch (err) {
    console.error('DeleteProduct error:', err);
    return errorResponse(res, 'Failed to delete product.');
  }
};

// ── PATCH /api/products/:id/availability (Owner only) ────────
export const toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: product, error } = await supabase
      .from('products')
      .select('id, is_available, created_by')
      .eq('id', id)
      .single();

    if (error || !product) {
      return errorResponse(res, 'Product not found.', 404);
    }

    if (product.created_by !== req.user.id) {
      return errorResponse(res, 'Unauthorized.', 403);
    }

    const { data: updated, error: updateErr } = await supabase
      .from('products')
      .update({ is_available: !product.is_available })
      .eq('id', id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    return successResponse(res, `Product is now ${updated.is_available ? 'available' : 'unavailable'}.`, {
      product: updated,
    });
  } catch (err) {
    console.error('ToggleAvailability error:', err);
    return errorResponse(res, 'Failed to toggle availability.');
  }
};