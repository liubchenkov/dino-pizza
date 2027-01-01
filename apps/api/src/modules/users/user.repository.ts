import type { Loaded } from "@mikro-orm/core";
import { EntityRepository } from "@mikro-orm/postgresql";

import type { User } from "./user.entity.js";

export class UserRepository extends EntityRepository<User> {
  findByEmail(email: string): Promise<User | null> {
    return this.findOne({ email });
  }

  findByEmailWithPasswordHash(
    email: string,
  ): Promise<Loaded<User, "passwordHash"> | null> {
    return this.findOne({ email }, { populate: ["passwordHash"] });
  }
}
