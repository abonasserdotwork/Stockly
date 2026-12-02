import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Enter your email")
    .email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export const passwordSchema = z.string().min(1, "Enter your password").regex(
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{6,}$/,
  "Password must be at least 6 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character"
);

const confirmPasswordSchema = z
  .string()
  .min(1, "Confirm your password");

const requireMatchingPasswords = (schema) =>
  schema.refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const registerSchema = requireMatchingPasswords(z.object({
  firstName: z.string().min(1, "Enter your first name"),
  lastName: z.string().min(1, "Enter your last name"),
  email: z
    .string()
    .min(1, "Enter your email")
    .email("Enter a valid email address"),
  password: passwordSchema,
  confirmPassword: confirmPasswordSchema,
}));

export const resetPasswordSchema = requireMatchingPasswords(z.object({
  password: passwordSchema,
  confirmPassword: confirmPasswordSchema,
}));