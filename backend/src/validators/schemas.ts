import { z } from 'zod';

const phoneRegex = /^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$|^(\+91[\s-]?)?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}$/;
const pincodeRegex = /^\d{6}$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;

export const loginSchema = z.object({
  username: z.string().trim().min(3, 'Username must be at least 3 characters.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerUserSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(usernameRegex, 'Username must be 3-30 characters (letters, numbers, underscores only).'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid Indian mobile or landline number (e.g. +91 98765 43210).'),
  email: z
    .union([z.string().trim().email('Enter a valid email address.'), z.literal('')])
    .optional(),
  address: z.string().trim().min(5, 'Address must be at least 5 characters.'),
  city: z.string().trim().min(2).default('Bengaluru'),
  locality: z.string().trim().min(2, 'Please select a valid locality.'),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, 'PIN code must be a valid 6-digit number (e.g. 560038).'),
});

export const registerRecyclerSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(usernameRegex, 'Username must be 3-30 characters (letters, numbers, underscores only).'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters.'),
  contactPerson: z.string().trim().min(2, 'Contact person name is required.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid Indian business phone number.'),
  email: z.string().trim().email('Enter a valid business email address.'),
  recyclerType: z.enum([
    'Authorized recycling company',
    'Local collection centre',
    'Electronic repair and refurbishment',
    'NGO & e-waste drive',
  ]),
  description: z.string().trim().min(10, 'Facility description must be at least 10 characters.'),
  address: z.string().trim().min(5, 'Facility address must be at least 5 characters.'),
  city: z.string().trim().min(2).default('Bengaluru'),
  locality: z.string().trim().min(2, 'Please select a locality.'),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, 'PIN code must be a valid 6-digit number.'),
  supportsPickup: z.boolean().default(true),
  supportsDropoff: z.boolean().default(true),
  supportedCategoryIds: z
    .array(z.coerce.number().int().positive())
    .min(1, 'Select at least one supported waste category.'),
});

export const submitWasteSchema = z.object({
  categoryId: z.coerce.number().int().positive('Please select a valid waste category.'),
  itemName: z.string().trim().min(2, 'Device or item name must be at least 2 characters.'),
  description: z.string().trim().min(5, 'Please describe the item condition (min 5 characters).'),
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.')
    .max(500, 'Quantity cannot exceed 500 units per submission.'),
  estimatedWeight: z
    .union([
      z.literal(''),
      z.coerce
        .number()
        .positive('Estimated weight must be greater than 0 kg.')
        .max(2000, 'Weight cannot exceed 2000 kg.'),
    ])
    .optional(),
  conditionType: z.enum(['working', 'repairable', 'dead_damaged', 'broken_parts']),
  city: z.string().trim().min(2).optional().default('Bengaluru'),
  locality: z.string().trim().min(2, 'Locality is required.'),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, 'PIN code must be a valid 6-digit number.'),
});

export const createDisposalRequestSchema = z
  .object({
    wasteItemId: z.coerce.number().int().positive('Please select a valid waste item.'),
    recyclerId: z.coerce.number().int().positive('Please select a valid recycler.'),
    disposalMethod: z.enum(['pickup', 'drop_off']),
    pickupAddress: z.string().trim().nullable().optional(),
    preferredDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be in YYYY-MM-DD format.'),
    preferredTime: z.string().trim().min(3, 'Please choose a preferred time slot.'),
    additionalInstructions: z.string().trim().max(500).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.disposalMethod === 'pickup' && (!data.pickupAddress || data.pickupAddress.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['pickupAddress'],
        message: 'Pickup address (at least 5 characters) is required for doorstep pickup.',
      });
    }
    const todayStr = new Date().toISOString().split('T')[0];
    if (data.preferredDate < todayStr) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preferredDate'],
        message: 'Preferred date cannot be in the past.',
      });
    }
  });

export const updateRequestStatusSchema = z
  .object({
    newStatus: z.enum([
      'Accepted',
      'Rejected',
      'Scheduled',
      'Collected',
      'Received',
      'Processing',
      'Completed',
      'Cancelled',
    ]),
    actualWeight: z.coerce.number().optional(),
    processingNotes: z.string().trim().max(1000).optional(),
    processingStatus: z
      .enum(['sorted', 'disassembled', 'materials_recovered', 'fully_recycled'])
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.newStatus === 'Completed') {
      if (!data.actualWeight || isNaN(data.actualWeight) || data.actualWeight <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['actualWeight'],
          message: 'Actual recorded weight (> 0 kg) is required to complete recycling.',
        });
      }
    }
  });

export const submitComplaintSchema = z.object({
  recyclerId: z.coerce.number().int().positive().nullable().optional(),
  disposalRequestId: z.coerce.number().int().positive().nullable().optional(),
  subject: z.string().trim().min(5, 'Subject must be at least 5 characters.').max(200),
  description: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters describing the issue.')
    .max(2000),
});

export const updateUserProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid Indian mobile or landline number.'),
  email: z
    .union([z.string().trim().email('Enter a valid email address.'), z.literal('')])
    .optional(),
  address: z.string().trim().min(5, 'Address must be at least 5 characters.'),
  city: z.string().trim().min(2).default('Bengaluru'),
  locality: z.string().trim().min(2, 'Please select a valid locality.'),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, 'PIN code must be a valid 6-digit number.'),
});

export const updateRecyclerProfileSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name must be at least 2 characters.'),
  contactPerson: z.string().trim().min(2, 'Contact person name is required.'),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, 'Enter a valid Indian business phone number.'),
  email: z.string().trim().email('Enter a valid business email address.'),
  recyclerType: z.enum([
    'Authorized recycling company',
    'Local collection centre',
    'Electronic repair and refurbishment',
    'NGO & e-waste drive',
  ]),
  description: z.string().trim().min(10, 'Facility description must be at least 10 characters.'),
  address: z.string().trim().min(5, 'Facility address must be at least 5 characters.'),
  city: z.string().trim().min(2).default('Bengaluru'),
  locality: z.string().trim().min(2, 'Please select a locality.'),
  pincode: z
    .string()
    .trim()
    .regex(pincodeRegex, 'PIN code must be a valid 6-digit number.'),
  supportsPickup: z.boolean(),
  supportsDropoff: z.boolean(),
  supportedCategoryIds: z
    .array(z.coerce.number().int().positive())
    .min(1, 'Select at least one supported waste category.'),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters.').max(100),
  description: z.string().trim().min(5, 'Description must be at least 5 characters.'),
  icon: z.string().trim().min(2).max(50).default('Cpu'),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(5).optional(),
  icon: z.string().trim().min(2).max(50).optional(),
  isActive: z.boolean().optional(),
});
