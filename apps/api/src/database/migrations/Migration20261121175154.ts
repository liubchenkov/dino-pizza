import { Migration } from '@mikro-orm/migrations';

export class Migration20261121175154 extends Migration {

  override name = 'Migration20261121175154';

  override up(): void | Promise<void> {
    this.addSql(`create table "refresh_tokens" ("id" uuid not null, "session_id" uuid not null, "token_hash" varchar(255) not null, "expires_at" timestamptz not null, "used_at" timestamptz null, "created_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "refresh_tokens_session_id_index" on "refresh_tokens" ("session_id");`);
    this.addSql(`alter table "refresh_tokens" add constraint "refresh_tokens_token_hash_unique" unique ("token_hash");`);

    this.addSql(`alter table "auth_sessions" drop constraint "auth_sessions_token_hash_unique";`);
    this.addSql(`alter table "auth_sessions" drop column "token_hash";`);

    this.addSql(`alter table "refresh_tokens" add constraint "refresh_tokens_session_id_foreign" foreign key ("session_id") references "auth_sessions" ("id") on delete cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "refresh_tokens" cascade;`);

    // The dropped hashes cannot be restored, and a not-null column cannot be
    // added to rows without a value: rolling back logs everyone out.
    this.addSql(`delete from "auth_sessions";`);
    this.addSql(`alter table "auth_sessions" add "token_hash" varchar(255) not null;`);
    this.addSql(`alter table "auth_sessions" add constraint "auth_sessions_token_hash_unique" unique ("token_hash");`);
  }

}
