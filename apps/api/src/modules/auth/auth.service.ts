import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

import { UserMapper } from "@/modules/users/user.mapper.js";
import { UsersService } from "@/modules/users/users.service.js";

import { AUTH_STRATEGY_TOKEN, type AuthStrategy } from "./auth-strategy.js";
import type { SessionMeta } from "./auth.types.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { PasswordService } from "./password/password.service.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
    @Inject(AUTH_STRATEGY_TOKEN)
    private readonly authStrategy: AuthStrategy,
  ) {}

  async me(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }

    return UserMapper.toResponse(user);
  }

  async register(dto: RegisterDto) {
    // Fast path only: skips argon2 for an email that is already taken.
    // The guarantee is the unique index, which UsersService.create turns
    // into the same 409 when two sign-ups race past this check.
    const user = await this.usersService.findByEmail(dto.email);

    if (user) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const createdUser = await this.usersService.create({
      email: dto.email,
      passwordHash,
      firstname: dto.firstname,
    });

    return UserMapper.toResponse(createdUser);
  }

  async login(dto: LoginDto, meta: SessionMeta) {
    const user = await this.usersService.findByEmailWithPasswordHash(dto.email);

    // No user and a user without a password (OAuth, passkeys) get the same
    // answer as a wrong password: the response must not reveal which it was.
    if (!user?.passwordHash) {
      throw new UnauthorizedException("Email or password is wrong");
    }

    const isPasswordMatch = await this.passwordService.verify(
      user.passwordHash,
      dto.password,
    );

    if (!isPasswordMatch) {
      throw new UnauthorizedException("Email or password is wrong");
    }

    const session = await this.authStrategy.createSession(user.id, meta);

    return { user: UserMapper.toResponse(user), ...session };
  }

  async logout(sessionId: string) {
    await this.authStrategy.revoke(sessionId);
  }
}
