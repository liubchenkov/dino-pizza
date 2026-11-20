import { Loaded, UniqueConstraintViolationException } from "@mikro-orm/core";
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import type { User } from "./user.entity.js";
import { UserRepository } from "./user.repository.js";

export type CreateUserInput = {
  email: string;
  /** `null` for users without a password (OAuth, passkeys). */
  passwordHash: string | null;
  firstname: string;
};

@Injectable()
export class UsersService {
  constructor(private readonly users: UserRepository) {}

  async getById(id: string): Promise<User> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.findOne({ email: normalizeEmail(email) });
  }

  async findByEmailWithPasswordHash(
    email: string,
  ): Promise<Loaded<User, "passwordHash"> | null> {
    return this.users.findOne(
      { email: normalizeEmail(email) },
      { populate: ["passwordHash"] },
    );
  }

  async findById(id: string): Promise<User | null> {
    return this.users.findOne({ id });
  }

  async create({
    email,
    passwordHash,
    firstname,
  }: CreateUserInput): Promise<User> {
    const user = this.users.create({
      email: normalizeEmail(email),
      passwordHash,
      firstname: firstname.trim(),
    });

    try {
      await this.users.persist(user).flush();
    } catch (error) {
      if (error instanceof UniqueConstraintViolationException) {
        throw new ConflictException("Email already registered");
      }
      throw error;
    }

    return user;
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
