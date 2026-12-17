import { z } from "zod";

const nameSchema = z
  .string({ error: "Enter your full name." })
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name must be no more than 100 characters.");

const emailSchema = z
  .string({ error: "Enter a valid email address." })
  .trim()
  .email("Enter a valid email address.")
  .max(254, "Email address is too long.")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string({ error: "Enter a password." })
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be no more than 72 characters.")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must be no more than 72 bytes.",
  );

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((fields) => fields.password === fields.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const signinSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72),
});

export const updateProfileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string({ error: "Enter your current password." }).min(1, "Enter your current password.").max(72),
    newPassword: passwordSchema,
    confirmPassword: z.string({ error: "Confirm your new password." }).min(1, "Confirm your new password."),
  })
  .refine((fields) => fields.newPassword === fields.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((fields) => fields.newPassword !== fields.currentPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return res.status(400).json({
        success: false,
        message: errors[0]?.message || "Please check your submitted details.",
        errors,
      });
    }

    req.validatedBody = result.data;
    return next();
  };
}
