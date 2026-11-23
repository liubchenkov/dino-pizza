import { Migration } from '@mikro-orm/migrations';

export class Migration20261123160500 extends Migration {

  override name = 'Migration20261123160500';

  override up(): void | Promise<void> {
    this.addSql(`alter table "auth_sessions" add "refresh_token_hash" varchar(255) null, add "previous_refresh_token_hash" varchar(255) null, add "rotated_at" timestamptz null;`);

    // Keeps live logins: each session takes its latest unused refresh token.
    this.addSql(`update "auth_sessions" s set "refresh_token_hash" = (select t."token_hash" from "refresh_tokens" t where t."session_id" = s."id" and t."used_at" is null order by t."created_at" desc limit 1);`);
    this.addSql(`delete from "auth_sessions" where "refresh_token_hash" is null;`);

    this.addSql(`alter table "auth_sessions" alter column "refresh_token_hash" set not null;`);
    this.addSql(`alter table "auth_sessions" add constraint "auth_sessions_refresh_token_hash_unique" unique ("refresh_token_hash");`);
    this.addSql(`alter table "auth_sessions" add constraint "auth_sessions_previous_refresh_token_hash_unique" unique ("previous_refresh_token_hash");`);

    this.addSql(`drop table if exists "refresh_tokens" cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`create table "refresh_tokens" ("id" uuid not null, "session_id" uuid not null, "token_hash" varchar(255) not null, "expires_at" timestamptz not null, "used_at" timestamptz null, "created_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "refresh_tokens_session_id_index" on "refresh_tokens" ("session_id");`);
    this.addSql(`alter table "refresh_tokens" add constraint "refresh_tokens_token_hash_unique" unique ("token_hash");`);
    this.addSql(`alter table "refresh_tokens" add constraint "refresh_tokens_session_id_foreign" foreign key ("session_id") references "auth_sessions" ("id") on delete cascade;`);

    // Only the current token survives the rollback: the previous one is lost.
    this.addSql(`insert into "refresh_tokens" ("id", "session_id", "token_hash", "expires_at", "used_at", "created_at") select gen_random_uuid(), "id", "refresh_token_hash", "expires_at", null, now() from "auth_sessions";`);

    this.addSql(`alter table "auth_sessions" drop constraint "auth_sessions_refresh_token_hash_unique";`);
    this.addSql(`alter table "auth_sessions" drop constraint "auth_sessions_previous_refresh_token_hash_unique";`);
    this.addSql(`alter table "auth_sessions" drop column "refresh_token_hash", drop column "previous_refresh_token_hash", drop column "rotated_at";`);
  }

}
