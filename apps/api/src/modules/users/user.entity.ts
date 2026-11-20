import {
  EntityRepositoryType,
  HiddenProps,
  OptionalProps,
} from "@mikro-orm/core";
import { Entity, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { UserRepository } from "./user.repository.js";

@Entity({ tableName: "users", repository: () => UserRepository })
export class User {
  [EntityRepositoryType]?: UserRepository;
  [OptionalProps]?:
    | "id"
    | "middlename"
    | "lastname"
    | "phone"
    | "city"
    | "avatarUrl"
    | "passwordHash"
    | "createdAt";
  [HiddenProps]?: "passwordHash";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @Property({ type: "string" })
  firstname: string;

  @Property({ type: "string", nullable: true })
  middlename: string | null = null;

  @Property({ type: "string", nullable: true })
  lastname: string | null = null;

  @Property({ type: "string", nullable: true })
  phone: string | null = null;

  @Property({ type: "string", nullable: true })
  city: string | null = null;

  @Property({ type: "string", unique: true })
  email: string;

  @Property({ type: "string", nullable: true, hidden: true, lazy: true })
  passwordHash: string | null = null;

  @Property({ type: "string", nullable: true })
  avatarUrl: string | null = null;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
