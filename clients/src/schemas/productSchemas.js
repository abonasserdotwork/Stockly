import { z } from "zod";

const isNumber = (v) => v.trim() !== "" && !Number.isNaN(Number(v));
const isWhole = (v) => isNumber(v) && Number.isInteger(Number(v)) && Number(v) >= 0;

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be at most 120 characters"),
  sku: z
    .string()
    .trim()
    .min(1, "Enter a SKU")
    .max(40, "SKU must be at most 40 characters"),
  category: z
    .string()
    .min(1, "Choose a category"),
  supplier: z.string(),
  price: z
    .string()
    .refine(isNumber, "Enter a price")
    .refine((v) => Number(v) >= 0, "Price must be 0 or more"),
  cost: z
    .string()
    .refine((v) => v.trim() === "" || (isNumber(v) && Number(v) >= 0), "Cost must be 0 or more"),
  quantity: z
    .string()
    .refine(isWhole, "Enter a whole number, 0 or more"),
  reorderLevel: z
    .string()
    .refine(isWhole, "Enter a whole number, 0 or more"),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters"),
});