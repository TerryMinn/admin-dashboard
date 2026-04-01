import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/server/api/trpc";
import { CreateUserSchema, UpdateUserSchema } from "@/modules/user/types/user";

export const userRouter = createTRPCRouter({
  // List users with pagination, search, and sorting
  list: publicProcedure
    .input(
      z.object({
        page: z.number().default(1),
        limit: z.number().default(10),
        q: z.string().optional(),
        sortBy: z.string().default("createdAt"),
        sortDir: z.enum(["asc", "desc"]).default("desc"),
        role: z.enum(["admin", "user", "moderator"]).optional(),
        status: z.enum(["active", "inactive", "suspended"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;

      // Build where clause
      const where: Record<string, unknown> = {};
      
      if (input.q) {
        where.OR = [
          { name: { contains: input.q, mode: "insensitive" } },
          { email: { contains: input.q, mode: "insensitive" } },
        ];
      }
      
      if (input.role) {
        where.role = input.role;
      }
      
      if (input.status) {
        where.status = input.status;
      }

      const [data, total] = await Promise.all([
        ctx.db.user.findMany({
          where,
          take: input.limit,
          skip,
          orderBy: { [input.sortBy]: input.sortDir },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            image: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
        ctx.db.user.count({ where }),
      ]);

      return {
        data,
        pagination: {
          currentPage: input.page,
          limit: input.limit,
          totalPages: Math.ceil(total / input.limit),
          totalItems: total,
        },
      };
    }),

  // Get single user by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.user.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          image: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    }),

  // Create new user
  create: publicProcedure
    .input(CreateUserSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.db.user.create({
        data: {
          name: input.name,
          email: input.email,
          phone: input.phone,
          role: input.role,
          status: input.status,
        },
      });
    }),

  // Update existing user
  update: publicProcedure
    .input(UpdateUserSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.user.update({
        where: { id },
        data,
      });
    }),

  // Delete user
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.user.delete({
        where: { id: input.id },
      });
    }),
});
