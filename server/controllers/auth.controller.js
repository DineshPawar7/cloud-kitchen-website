import bcrypt from 'bcryptjs';
import supabase from '../config/supabase.js';
import { generateToken } from '../config/jwt.js';
import { successResponse, errorResponse } from '../config/response.js';

// ── Register ──────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if email already exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return errorResponse(res, 'Email already registered.', 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const { data: user, error } = await supabase
      .from('users')
      .insert({ name, email, password: hashedPassword, role })
      .select('id, name, email, role, created_at')
      .single();

    if (error) throw error;

    const token = generateToken({ id: user.id, email: user.email, role: user.role });

    return successResponse(res, 'Registration successful.', { user, token }, 201);
  } catch (err) {
    console.error('Register error:', err);
    return errorResponse(res, 'Registration failed. Please try again.');
  }
};

// ── Login ─────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, password, role')
      .eq('email', email)
      .single();

    if (error || !user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });

    // Don't send password in response
    const { password: _, ...safeUser } = user;

    return successResponse(res, 'Login successful.', { user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err);
    return errorResponse(res, 'Login failed. Please try again.');
  }
};

// ── Get current user ──────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return errorResponse(res, 'User not found.', 404);
    }

    return successResponse(res, 'User fetched.', { user });
  } catch (err) {
    console.error('GetMe error:', err);
    return errorResponse(res, 'Failed to fetch user.');
  }
};