import {
  EntityRepositoryType,
  HiddenProps,
  OptionalProps,
} from "@mikro-orm/core";
import {
  Embedded,
  Entity,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";
import { v7 as uuidv7 } from "uuid";

import { SavedAddress } from "./saved-address.embeddable.js";
import { UserRepository } from "./user.repository.js";

@Entity({ tableName: "users", repository: () => UserRepository })
export class User {
  [EntityRepositoryType]?: UserRepository;
  [OptionalProps]?:
    | "id"
    | "middleName"
    | "lastName"
    | "phone"
    | "city"
    | "avatarUrl"
    | "address"
    | "passwordHash"
    | "createdAt";
  [HiddenProps]?: "passwordHash";

  @PrimaryKey({ type: "uuid" })
  id: string = uuidv7();

  @Property({ type: "string", fieldName: "firstname" })
  firstName: string;

  @Property({ type: "string", fieldName: "middlename", nullable: true })
  middleName: string | null = null;

  @Property({ type: "string", fieldName: "lastname", nullable: true })
  lastName: string | null = null;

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

  @Embedded({ entity: () => SavedAddress, nullable: true })
  address: SavedAddress | null = null;

  @Property({ type: "datetime" })
  createdAt: Date = new Date();
}
