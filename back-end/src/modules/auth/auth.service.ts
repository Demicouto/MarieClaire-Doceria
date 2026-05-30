import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import type { LoginInput, RegisterInput } from "./auth.schema.js";

function signToken(user: { id: string; role: "CUSTOMER" | "ADMIN" }) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"]
  });
}

export const authService = {
  async register(input: RegisterInput) {
    const existingUser = await usersRepository.findByEmail(input.email);

    if (existingUser) {
      throw new AppError("Email ja cadastrado.", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await usersRepository.create({
      email: input.email,
      name: input.name,
      passwordHash
    });

    return {
      user,
      token: signToken(user)
    };
  },

  async login(input: LoginInput) {
    const user = await usersRepository.findByEmail(input.email);

    if (!user) {
      throw new AppError("Email ou senha invalidos.", 401);
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordMatches) {
      throw new AppError("Email ou senha invalidos.", 401);
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      },
      token: signToken(user)
    };
  }
};
