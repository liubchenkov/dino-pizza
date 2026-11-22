import type { EntityCtor } from "@mikro-orm/core";

import { BaseRepository } from "@/database/base.repository.js";

import type { AuthSession } from "./auth-session.entity.js";
import type { RefreshToken } from "./refresh-token.entity.js";

export class AuthSessionRepository extends BaseRepository<AuthSession> {
  private get refreshTokenEntity(): EntityCtor<RefreshToken> {
    return this.em.getMetadata().getByClassName<RefreshToken>("RefreshToken")
      .class;
  }

  createRefreshToken(data: {
    session: AuthSession;
    tokenHash: string;
    expiresAt: Date;
  }): RefreshToken {
    return this.em.create(this.refreshTokenEntity, data);
  }

  findRefreshTokenByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.em.findOne(
      this.refreshTokenEntity,
      { tokenHash },
      { populate: ["session"] },
    );
  }

  async markRefreshTokenUsed(id: string): Promise<boolean> {
    const updated = await this.em.nativeUpdate(
      this.refreshTokenEntity,
      { id, usedAt: null },
      { usedAt: new Date() },
    );
    return updated === 1;
  }
}
