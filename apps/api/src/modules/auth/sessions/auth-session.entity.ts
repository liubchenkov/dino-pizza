import { EntityRepositoryType, OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { User } from "@/modules/users/user.entity.js";

import { AuthSessionRepository } from "./auth-session.repository.js";

@Entity({ tableName: "auth_sessions", repository: () => AuthSessionRepository })
export class AuthSession {
  [EntityRepositoryType]?: AuthSessionRepository;
  [OptionalProps]?:
    | "id"
    | "previousRefreshTokenHash"
    | "rotatedAt"
    | "userAgent"
    | "ip"
    | "createdAt"
    | "lastUsedAt"
    | "revokedAt";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => User, { ref: true, index: true, deleteRule: "cascade" })
  user: Ref<User>;

  @Property({ type: "string", unique: true })
  refreshTokenHash: string;

  // Kept to tell a parallel refresh (within the grace window) from a stolen
  // token replayed later (RFC 9700 §4.14).
  @Property({ type: "string", nullable: true, unique: true })
  previousRefreshTokenHash: string | null = null;

  @Property({ type: "datetime", nullable: true })
  rotatedAt: Date | null = null;

  @Property({ type: "text", nullable: true })
  userAgent: string | null = null;

  @Property({ type: "string", nullable: true })
  ip: string | null = null;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();

  @Property({ type: "datetime" })
  lastUsedAt: Date = new Date();

  @Property({ type: "datetime" })
  expiresAt: Date;

  @Property({ type: "datetime", nullable: true })
  revokedAt: Date | null = null;
}
