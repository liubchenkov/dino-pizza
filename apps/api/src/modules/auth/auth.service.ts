import { EntityManager } from "@mikro-orm/postgresql";
import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";

import { UserMapper } from "@/modules/users/user.mapper.js";
import { UsersService } from "@/modules/users/users.service.js";

import type { RefreshedTokens, SessionMeta } from "./auth.types.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { PasswordService } from "./password/password.service.js";
import { AuthSessionService } from "./sessions/auth-session.service.js";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly authSessionService: AuthSessionService,
    private readonly em: EntityManager,
  ) {}

  async me(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }

    return UserMapper.toResponse(user);
  }

  async register(dto: RegisterDto) {
    const user = await this.usersService.findByEmail(dto.email);

    if (user) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const createdUser = await this.usersService.create({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
    });

    this.logger.log({ userId: createdUser.id }, "User registered");

    return UserMapper.toResponse(createdUser);
  }

  async login(dto: LoginDto, meta: SessionMeta) {
    const user = await this.usersService.findByEmailWithPasswordHash(dto.email);

    if (!user?.passwordHash) {
      this.logger.warn(
        { reason: user ? "no_password" : "unknown_email" },
        "Login failed",
      );
      throw new UnauthorizedException("Email or password is wrong");
    }

    const isPasswordMatch = await this.passwordService.verify(
      user.passwordHash,
      dto.password,
    );

    if (!isPasswordMatch) {
      this.logger.warn(
        { userId: user.id, reason: "wrong_password" },
        "Login failed",
      );
      throw new UnauthorizedException("Email or password is wrong");
    }

    const tokens = await this.authSessionService.createSession(user.id, meta);

    this.logger.log({ userId: user.id }, "User logged in");

    return { user: UserMapper.toResponse(user), tokens };
  }

  async refresh(
    refreshToken: string,
    meta: SessionMeta,
  ): Promise<RefreshedTokens | null> {
    return this.em.transactional(() =>
      this.authSessionService.refresh(refreshToken, meta),
    );
  }

  async logout(sessionId: string) {
    await this.authSessionService.revoke(sessionId);

    this.logger.log({ sessionId }, "User logged out");
  }
}
