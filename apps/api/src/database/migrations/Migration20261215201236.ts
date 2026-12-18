import { Migration } from '@mikro-orm/migrations';

export class Migration20261215201236 extends Migration {

  override name = 'Migration20261215201236';

  override up(): void | Promise<void> {
    this.addSql(`alter table "cart_items" drop constraint "cart_items_product_size_id_foreign";`);
    this.addSql(`alter table "order_items" drop constraint "order_items_product_size_id_foreign";`);

    this.addSql(`create table "product_variants" ("id" uuid not null, "product_id" uuid not null, "size" varchar(255) not null, "crust" varchar(255) null, "price" int not null, "volume" double precision not null, primary key ("id"));`);
    this.addSql(`create index "product_variants_product_id_index" on "product_variants" ("product_id");`);
    this.addSql(`create unique index product_variants_product_id_size_crust_unique on product_variants (product_id, size, crust) nulls not distinct;`);

    this.addSql(`drop table if exists "product_options" cascade;`);
    this.addSql(`drop table if exists "product_sizes" cascade;`);

    this.addSql(`alter table "order_items" add "crust" varchar(255) null;`);
    this.addSql(`alter table "order_items" rename column "product_size_id" to "variant_id";`);
    this.addSql(`update "order_items" set "variant_id" = null;`);
    this.addSql(`alter table "order_items" add constraint "order_items_variant_id_foreign" foreign key ("variant_id") references "product_variants" ("id") on delete set null;`);

    this.addSql(`alter table "cart_items" drop constraint "cart_items_user_id_product_size_id_unique";`);
    this.addSql(`alter table "cart_items" rename column "product_size_id" to "variant_id";`);
    this.addSql(`delete from "cart_items";`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_variant_id_foreign" foreign key ("variant_id") references "product_variants" ("id") on delete cascade;`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_user_id_variant_id_unique" unique ("user_id", "variant_id");`);

    this.addSql(`alter table "product_variants" add constraint "product_variants_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "order_items" drop constraint "order_items_variant_id_foreign";`);
    this.addSql(`alter table "cart_items" drop constraint "cart_items_variant_id_foreign";`);

    this.addSql(`create table "product_options" ("id" uuid not null, "price" int not null, "product_id" uuid not null, "type" varchar(255) not null, primary key ("id"));`);
    this.addSql(`create index "product_options_product_id_index" on "product_options" ("product_id");`);

    this.addSql(`create table "product_sizes" ("id" uuid not null, "price" int not null, "product_id" uuid not null, "type" varchar(255) not null, "volume" double precision not null, primary key ("id"));`);
    this.addSql(`create index "product_sizes_product_id_index" on "product_sizes" ("product_id");`);

    this.addSql(`drop table if exists "product_variants" cascade;`);

    this.addSql(`alter table "cart_items" drop constraint "cart_items_user_id_variant_id_unique";`);
    this.addSql(`alter table "cart_items" rename column "variant_id" to "product_size_id";`);
    this.addSql(`delete from "cart_items";`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_product_size_id_foreign" foreign key ("product_size_id") references "product_sizes" ("id") on delete cascade;`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_user_id_product_size_id_unique" unique ("user_id", "product_size_id");`);

    this.addSql(`alter table "order_items" drop column "crust";`);
    this.addSql(`alter table "order_items" rename column "variant_id" to "product_size_id";`);
    this.addSql(`update "order_items" set "product_size_id" = null;`);
    this.addSql(`alter table "order_items" add constraint "order_items_product_size_id_foreign" foreign key ("product_size_id") references "product_sizes" ("id") on delete set null;`);

    this.addSql(`alter table "product_options" add constraint "product_options_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);

    this.addSql(`alter table "product_sizes" add constraint "product_sizes_product_id_foreign" foreign key ("product_id") references "products" ("id") on delete cascade;`);
  }

}
