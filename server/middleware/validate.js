import Joi from 'joi';
import { errorResponse } from '../config/response.js';

// ── Auth Schemas ──────────────────────────────────────────────
export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  role: Joi.string().valid('customer', 'owner').default('customer'),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// ── Product Schema ────────────────────────────────────────────
export const productSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  description: Joi.string().min(10).max(2000).required(),
  price: Joi.number().positive().precision(2).required(),
  prep_time: Joi.number().integer().min(1).max(300).required(),
  category: Joi.string().max(100).required(),
  is_available: Joi.boolean().default(true),
});

export const productUpdateSchema = Joi.object({
  title: Joi.string().min(2).max(200),
  description: Joi.string().min(10).max(2000),
  price: Joi.number().positive().precision(2),
  prep_time: Joi.number().integer().min(1).max(300),
  category: Joi.string().max(100),
  is_available: Joi.boolean(),
});

// ── Middleware factory ────────────────────────────────────────
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });

  if (error) {
    const errors = error.details.map((d) => d.message);
    return errorResponse(res, 'Validation failed', 400, errors);
  }

  req.body = value;
  next();
};