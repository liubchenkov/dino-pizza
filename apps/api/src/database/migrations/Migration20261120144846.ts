import { Migration } from '@mikro-orm/migrations';

export class Migration20261120144846 extends Migration {

  override name = 'Migration20261120144846';

  override up(): void | Promise<void> {
    this.addSql(`create table "products" ("id" uuid not null, "category" varchar(255) not null, "name" varchar(255) not null, "description" text not null, "img" varchar(255) not null, "calories" int not null, "protein" varchar(255) not null, "total_fat" varchar(255) not null, "carbohydrates" varchar(255) not null, "sodium" varchar(255) not null, "allergens" text[] not null, "is_vegetarian" boolean not null default false, "is_gluten_free" boolean not null default false, "is_novelty" boolean not null default false, "is_hit" boolean not null default false, primary key ("id"));`);
    this.addSql(`create index "products_category_index" on "products" ("category");`);

    this.addSql(`create table "product_ingredients" ("id" uuid not null, "product_id" uuid not null, "type" varchar(255) not null, "price" int not null, "img" varchar(255) not null, primary key ("id"));`);
    this.addSql(`create index "product_ingredients_product_id_index" on "product_ingredients" ("product_id");`);

    this.addSql(`create table "product_options" ("id" uuid not null, "product_id" uuid not null, "type" varchar(255) not null, "price" int not null, primary key ("id"));`);
    this.addSql(`create index "product_options_product_id_index" on "product_options" ("product_id");`);

    this.addSql(`create table "product_sizes" ("id" uuid not null, "product_id" uuid not null, "type" varchar(255) not null, "price" int not null, "volume" double precision not null, primary key ("id"));`);
    this.addSql(`create index "product_sizes_product_id_index" on "product_sizes" ("product_id");`);

    this.addSql(`create table "users" ("id" uuid not null, "firstname" varchar(255) not null, "middlename" varchar(255) null, "lastname" varchar(255) null, "phone" varchar(255) null, "city" varchar(255) null, "email" varchar(255) not null, "password_hash" varchar(255) null, "avatar_url" varchar(255) null, "created_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);

    this.addSql(`create table "auth_sessions" ("id" uuid not null, "user_id" uuid not null, "token_hash" varchar(255) not null, "user_agent" text null, "ip" varchar(255) null, "created_at" timestamptz not null, "last_used_at" timestamptz not null, "expires_at" timestamptz not null, "revoked_at" timestamptz null, primary key ("id"));`);
    this.addSql(`create index "auth_sessions_user_id_index" on "auth_sessions" ("user_id");`);
    this.addSql(`alter table "auth_sessions" add constraint "auth_sessions_token_hash_unique" unique ("token_hash");`);

    this.addSql(`alter table "product_ingredients" add constraint "product_ingredients_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);

    this.addSql(`alter table "product_options" add constraint "product_options_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);

    this.addSql(`alter table "product_sizes" add constraint "product_sizes_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);

    this.addSql(`alter table "auth_sessions" add constraint "auth_sessions_user_id_foreign" foreign key ("user_id") references "users" ("id") on delete cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "product_ingredients" drop constraint "product_ingredients_product_id_foreign";`);
    this.addSql(`alter table "product_options" drop constraint "product_options_product_id_foreign";`);
    this.addSql(`alter table "product_sizes" drop constraint "product_sizes_product_id_foreign";`);
    this.addSql(`alter table "auth_sessions" drop constraint "auth_sessions_user_id_foreign";`);

    this.addSql(`drop table if exists "products" cascade;`);
    this.addSql(`drop table if exists "product_ingredients" cascade;`);
    this.addSql(`drop table if exists "product_options" cascade;`);
    this.addSql(`drop table if exists "product_sizes" cascade;`);
    this.addSql(`drop table if exists "users" cascade;`);
    this.addSql(`drop table if exists "auth_sessions" cascade;`);
  }

}
