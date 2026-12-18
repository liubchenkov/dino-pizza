import { Loaded, UniqueConstraintViolationException } from "@mikro-orm/core";
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import type { SaveAddressDto } from "./dto/save-address.dto.js";
import type { UpdateProfileDto } from "./dto/update-profile.dto.js";
import type { UserResponseDto } from "./dto/user-response.dto.js";
import { SavedAddress } from "./saved-address.embeddable.js";
import type { User } from "./user.entity.js";
import { UserMapper } from "./user.mapper.js";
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

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    const user = await this.getById(userId);

    user.firstname = dto.firstname;
    user.email = normalizeEmail(dto.email);
    user.phone = dto.phone ?? null;

    try {
      await this.users.persist(user).flush();
    } catch (error) {
      if (error instanceof UniqueConstraintViolationException) {
        throw new ConflictException("Email already registered");
      }
      throw error;
    }

    return UserMapper.toResponse(user);
  }

  async saveAddress(
    userId: string,
    dto: SaveAddressDto,
  ): Promise<UserResponseDto> {
    const user = await this.getById(userId);

    user.address = Object.assign(new SavedAddress(), {
      city: dto.city,
      street: dto.street,
      house: dto.house,
      latitude: dto.latitude,
      longitude: dto.longitude,
      entrance: dto.entrance ?? null,
      doorCode: dto.doorCode ?? null,
      floor: dto.floor ?? null,
      apartment: dto.apartment ?? null,
      courierComment: dto.courierComment ?? null,
    });

    await this.users.persist(user).flush();

    return UserMapper.toResponse(user);
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
