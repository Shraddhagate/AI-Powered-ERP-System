import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  tenantSlug: z.string().min(1, 'Tenant slug is required').regex(/^[a-z0-9-]+$/, 'Lowercase alphanumeric with hyphens only'),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name too short'),
  lastName: z.string().min(2, 'Last name too short'),
  email: z.string().email(),
  password: z.string().min(8, 'Minimum 8 characters'),
  tenantSlug: z.string().min(1),
});

export const createEmployeeSchema = z.object({
  employeeCode: z.string().min(1, 'Required'),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  position: z.string().min(2),
  salary: z.coerce.number().positive('Salary must be positive'),
  hireDate: z.string().min(1, 'Required'),
  departmentId: z.string().min(1, 'Select a department'),
});

export const createProductSchema = z.object({
  sku: z.string().min(1, 'Required'),
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().positive(),
  cost: z.coerce.number().positive(),
  reorderPoint: z.coerce.number().int().min(0).default(10),
  category: z.string().optional(),
  supplierId: z.string().optional(),
  initialQty: z.coerce.number().int().min(0),
});

export const journalEntrySchema = z.object({
  reference: z.string().min(1),
  description: z.string().min(1),
  date: z.string().min(1),
  lines: z
    .array(
      z.object({
        debitAccountId: z.string().optional(),
        creditAccountId: z.string().optional(),
        amount: z.coerce.number().positive(),
        description: z.string().optional(),
      }),
    )
    .min(2, 'At least 2 lines required'),
});

export const updateEmployeeSchema = createEmployeeSchema.partial().omit({ employeeCode: true });
export const updateProductSchema = createProductSchema.partial().omit({ sku: true, initialQty: true });

export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const createTransactionSchema = z.object({
  reference: z.string().min(1, 'Required'),
  type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']),
  amount: z.coerce.number().positive('Must be positive'),
  description: z.string().min(2, 'Required'),
  date: z.string().min(1, 'Required'),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type JournalEntryInput = z.infer<typeof journalEntrySchema>;

export const createSupplierSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
});

export const updateSupplierSchema = createSupplierSchema;

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
