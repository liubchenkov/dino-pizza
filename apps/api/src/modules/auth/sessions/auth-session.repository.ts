import { BaseRepository } from "@/database/base.repository.js";

import type { AuthSession } from "./auth-session.entity.js";

export class AuthSessionRepository extends BaseRepository<AuthSession> {}
