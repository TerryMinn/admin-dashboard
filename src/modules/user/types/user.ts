import { z } from "zod";

// Base User schema
export const UserSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  role: z.enum(["admin", "user", "moderator"]),
  status: z.enum(["active", "inactive", "suspended"]),
  image: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;

// Create User schema
export const CreateUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  role: z.enum(["admin", "user", "moderator"]).default("user"),
  status: z.enum(["active", "inactive", "suspended"]).default("active"),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

// Update User schema
export const UpdateUserSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
  role: z.enum(["admin", "user", "moderator"]).optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
});

export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;

// List query params
export const UserListQuerySchema = z.object({
  page: z.number().default(1),
  limit: z.number().default(10),
  q: z.string().optional(),
  sortBy: z.string().default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  role: z.enum(["admin", "user", "moderator"]).optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
});

export type UserListQuery = z.infer<typeof UserListQuerySchema>;
