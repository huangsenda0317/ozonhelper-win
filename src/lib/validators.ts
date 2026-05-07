import { z } from 'zod';

export const emailSchema = z.string().email('请输入有效的邮箱地址');
export const phoneSchema = z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的手机号');
export const passwordSchema = z.string().min(8, '密码至少8位').max(100);

export const registerSchema = z.object({
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  password: passwordSchema,
  name: z.string().min(1, '请输入姓名').max(50),
}).refine(data => data.email || data.phone, {
  message: '邮箱和手机号至少填写一项',
});

export const loginSchema = z.object({
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  password: passwordSchema,
}).refine(data => data.email || data.phone, {
  message: '邮箱和手机号至少填写一项',
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const storeCreateSchema = z.object({
  name: z.string().min(1),
  clientId: z.string().min(1),
  apiKey: z.string().min(1),
});

export const pricingInputSchema = z.object({
  purchaseCostCny: z.number().positive(),
  weightKg: z.number().positive(),
  categoryId: z.string().optional(),
  targetMargin: z.number().min(0).max(0.9).default(0.25),
  storeId: z.string().uuid().optional(),
});

export const productCreateSchema = z.object({
  storeId: z.string().uuid(),
  offerId: z.string().min(1),
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  price: z.number().positive(),
  oldPrice: z.number().positive().optional(),
  stock: z.number().int().min(0).default(0),
  categoryId: z.string().optional(),
  images: z.array(z.string().url()).min(1),
  templateId: z.string().uuid().optional(),
  watermarkTemplateId: z.string().uuid().optional(),
});
