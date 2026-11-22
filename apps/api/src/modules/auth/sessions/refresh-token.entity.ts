import { OptionalProps, type Ref } from "@mikro-orm/core";
import {
  Entity,
  ManyToOne,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { AuthSession } from "./auth-session.entity.js";

@Entity({ tableName: "refresh_tokens" })
export class RefreshToken {
  [OptionalProps]?: "id" | "usedAt" | "createdAt";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @ManyToOne(() => AuthSession, {
    ref: true,
    index: true,
    deleteRule: "cascade",
  })
  session: Ref<AuthSession>;

  @Property({ type: "string", unique: true })
  tokenHash: string;

  @Property({ type: "datetime" })
  expiresAt: Date;

  @Property({ type: "datetime", nullable: true })
  usedAt: Date | null = null;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
