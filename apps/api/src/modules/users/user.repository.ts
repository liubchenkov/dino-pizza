import { BaseRepository } from "@/database/base.repository.js";

import type { User } from "./user.entity.js";

export class UserRepository extends BaseRepository<User> {}
