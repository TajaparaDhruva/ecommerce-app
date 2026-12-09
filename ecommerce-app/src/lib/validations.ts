import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerApiSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters"),
});

export const registerSchema = registerApiSchema
  .extend({
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must contain 10 digits"),
  address: z
    .string()
    .trim()
    .min(5, "Please enter your complete street address"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Pincode must contain 6 digits"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const productSchema = z.object({
  id: z
    .number({ message: "Product ID must be a valid number" })
    .int("Product ID must be a whole number")
    .min(1, "Product ID must be at least 1"),
  name: z.string().trim().min(2, "Product name is required"),
  category: z.string().trim().min(2, "Category is required"),
  price: z
    .number({ message: "Selling price must be a valid number" })
    .min(0, "Selling price cannot be negative"),
  oldPrice: z
    .number({ message: "Old price must be a valid number" })
    .min(0, "Old price cannot be negative"),
  rating: z
    .number({ message: "Rating must be a valid number" })
    .min(0, "Rating must be between 0 and 5")
    .max(5, "Rating must be between 0 and 5"),
  stock: z
    .number({ message: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  image: z.string().trim().min(1, "Product image path or URL is required"),
  color: z.string().trim().min(1, "Background color class is required"),
  description: z
    .string()
    .trim()
    .min(5, "Description must contain at least 5 characters"),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export const reviewSchema = z.object({
  rating: z
    .number({ message: "Rating is required" })
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string()
    .trim()
    .min(3, "Review must contain at least 3 characters")
    .max(1000, "Review cannot exceed 1000 characters"),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const orderActionSchema = z.object({
  action: z.enum(["cancel", "return"]),
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a reason (at least 3 characters)")
    .max(500, "Reason cannot exceed 500 characters"),
});
