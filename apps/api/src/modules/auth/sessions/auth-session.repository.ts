import { BaseRepository } from "@/database/base.repository.js";

import type { SessionMeta } from "../auth.types.js";
import type { AuthSession } from "./auth-session.entity.js";

export class AuthSessionRepository extends BaseRepository<AuthSession> {
  findByRefreshTokenHash(tokenHash: string): Promise<AuthSession | null> {
    return this.findOne({
      $or: [
        { refreshTokenHash: tokenHash },
        { previousRefreshTokenHash: tokenHash },
      ],
    });
  }

  async rotateRefreshToken(
    id: string,
    usedTokenHash: string,
    data: SessionMeta & {
      refreshTokenHash: string;
      rotatedAt: Date;
      expiresAt: Date;
    },
  ): Promise<boolean> {
    const updated = await this.nativeUpdate(
      { id, refreshTokenHash: usedTokenHash },
      {
        ...data,
        previousRefreshTokenHash: usedTokenHash,
        lastUsedAt: data.rotatedAt,
      },
    );
    return updated === 1;
  }
}
