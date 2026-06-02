import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import type { LoginInput, RegisterInput, UpdateProfileInput } from "./auth.schema.js";

function signToken(user: { id: string; role: "CUSTOMER" | "ADMIN" }) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"]
  });
}

function toNullable(value: string | null | undefined) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value.trim() === "") {
    return null;
  }

  return value.trim();
}

function toBirthday(value: string | null | undefined) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value.trim() === "") {
    return null;
  }

  return new Date(`${value}T00:00:00.000Z`);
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
        phone: user.phone,
        birthday: user.birthday,
        favorite: user.favorite,
        notes: user.notes,
        newsletter: user.newsletter,
        whatsapp: user.whatsapp,
        role: user.role,
        createdAt: user.createdAt
      },
      token: signToken(user)
    };
  },

  async profile(userId: string) {
    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new AppError("Usuario nao encontrado.", 404);
    }

    return user;
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    await this.profile(userId);

    return usersRepository.updateProfile(userId, {
      name: toNullable(input.name),
      phone: toNullable(input.phone),
      birthday: toBirthday(input.birthday),
      favorite: toNullable(input.favorite),
      notes: toNullable(input.notes),
      newsletter: input.newsletter,
      whatsapp: input.whatsapp
    });
  }
};
