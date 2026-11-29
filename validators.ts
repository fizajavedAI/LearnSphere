import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
      .regex(/[0-9]/, "Password must include at least one number."),
    confirmPassword: z.string(),
    requestedRole: z.enum(["student", "instructor"]).default("student"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
      .regex(/[0-9]/, "Password must include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters.").max(150),
  message: z.string().trim().min(15, "Message must be at least 15 characters.").max(3000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  headline: z.string().trim().max(140).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  learning_interests: z.array(z.string().trim().min(1)).max(12).default([]),
});

export const reviewSchema = z.object({
  courseId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Please share at least 10 characters in your review.").max(1500),
});

export const courseSchema = z.object({
  title: z.string().trim().min(4, "Course title must be at least 4 characters.").max(140),
  subtitle: z.string().trim().min(8, "Subtitle must be at least 8 characters.").max(240),
  description: z.string().trim().min(20, "Description must be at least 20 characters.").max(5000),
  category_id: z.string().uuid("Select a valid category."),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  price: z.coerce.number().min(0).max(9999),
  is_free: z.boolean(),
  duration_minutes: z.coerce.number().int().min(10).max(5000),
  thumbnail_url: z.string().trim().optional().default(""),
  learning_objectives: z.array(z.string().trim().min(2)).min(1, "Add at least one learning objective."),
  prerequisites: z.array(z.string().trim().min(2)).default([]),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const lessonSchema = z.object({
  course_id: z.string().uuid(),
  module_title: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(5).max(3000),
  video_url: z.string().trim().optional().default(""),
  duration_seconds: z.coerce.number().int().min(30).max(36000),
  position: z.coerce.number().int().min(1),
  is_preview: z.boolean().default(false),
});
