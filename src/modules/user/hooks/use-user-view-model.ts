"use client";

import { api } from "@/trpc/react";
import { useQueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateUserSchema,
  UpdateUserSchema,
  type CreateUserInput,
  type UpdateUserInput,
  type User,
} from "../types/user";

// Query hook for user list
export const useUserQuery = () => {
  const searchParams = useSearchParams();

  const query = {
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 10),
    q: searchParams.get("q") ?? undefined,
    sortBy: searchParams.get("sortBy") ?? "createdAt",
    sortDir: (searchParams.get("sortDir") as "asc" | "desc") ?? "desc",
  };

  const { data, isLoading, error } = api.user.list.useQuery(query);

  return { data, isLoading, error, query };
};

// Create user mutation with optimistic update
export const useCreateUserMutation = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  const { query } = useUserQuery();
  const queryKey = getQueryKey(api.user.list, query, "query");

  const form = useForm<CreateUserInput>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "user" as const,
      status: "active" as const,
    },
  });

  const mutation = api.user.create.useMutation({
    onMutate: async (newUser) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);

      // Optimistic update
      queryClient.setQueryData(queryKey, (old: unknown) => {
        const oldData = old as { data: User[]; pagination: unknown } | undefined;
        if (!oldData) return oldData;

        return {
          ...oldData,
          data: [
            {
              ...newUser,
              id: `temp-${Date.now()}`,
              createdAt: new Date(),
              updatedAt: new Date(),
              image: null,
              emailVerified: null,
            },
            ...oldData.data,
          ],
        };
      });

      return { previous };
    },
    onError: (_err, _newUser, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      onSuccess?.();
    },
  });

  const onSubmit = form.handleSubmit((data) => mutation.mutate(data));

  return { form, onSubmit, isPending: mutation.isPending };
};

// Update user mutation with optimistic update
export const useUpdateUserMutation = (user: User | null, onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  const { query } = useUserQuery();
  const queryKey = getQueryKey(api.user.list, query, "query");

  const form = useForm<UpdateUserInput>({
    resolver: zodResolver(UpdateUserSchema),
    defaultValues: {
      id: user?.id ?? "",
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      role: user?.role as "admin" | "user" | "moderator" ?? "user",
      status: user?.status as "active" | "inactive" | "suspended" ?? "active",
    },
  });

  const mutation = api.user.update.useMutation({
    onMutate: async (updatedUser) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);

      queryClient.setQueryData(queryKey, (old: unknown) => {
        const oldData = old as { data: User[]; pagination: unknown } | undefined;
        if (!oldData) return oldData;

        return {
          ...oldData,
          data: oldData.data.map((u) =>
            u.id === updatedUser.id ? { ...u, ...updatedUser, updatedAt: new Date() } : u
          ),
        };
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      onSuccess?.();
    },
  });

  const onSubmit = form.handleSubmit((data) => mutation.mutate(data));

  return { form, onSubmit, isPending: mutation.isPending };
};

// Delete user mutation with optimistic update
export const useDeleteUserMutation = (userId: string, onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  const { query } = useUserQuery();
  const queryKey = getQueryKey(api.user.list, query, "query");

  const mutation = api.user.delete.useMutation({
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);

      queryClient.setQueryData(queryKey, (old: unknown) => {
        const oldData = old as { data: User[]; pagination: unknown } | undefined;
        if (!oldData) return oldData;

        return {
          ...oldData,
          data: oldData.data.filter((u) => u.id !== userId),
        };
      });

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      onSuccess?.();
    },
  });

  return {
    onDelete: () => mutation.mutate({ id: userId }),
    isPending: mutation.isPending,
  };
};
