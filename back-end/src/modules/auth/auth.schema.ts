import { z } from "zod";

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().min(2).max(120).optional(),
      email: z.string().email().toLowerCase(),
      password: z.string().min(8).max(72),
      confirmPassword: z.string().min(8).max(72).optional()
    })
    .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
      message: "As senhas nao conferem.",
      path: ["confirmPassword"]
    })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email().toLowerCase(),
    password: z.string().min(1)
  })
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
