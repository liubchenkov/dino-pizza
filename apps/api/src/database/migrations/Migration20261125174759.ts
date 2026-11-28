import { Migration } from '@mikro-orm/migrations';

export class Migration20261125174759 extends Migration {

  override name = 'Migration20261125174759';

  override up(): void | Promise<void> {
    this.addSql(`create table "cart_items" ("id" uuid not null, "user_id" uuid not null, "product_size_id" uuid not null, "quantity" int not null default 1, "created_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_user_id_product_size_id_unique" unique ("user_id", "product_size_id");`);

    this.addSql(`alter table "cart_items" add constraint "cart_items_user_id_foreign" foreign key ("user_id") references "users" ("id") on delete cascade;`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_product_size_id_foreign" foreign key ("product_size_id") references "product_sizes" ("id") on delete cascade;`);
    this.addSql(`alter table "cart_items" add constraint "cart_items_check" check (quantity between 1 and 99);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "cart_items" cascade;`);
  }

}
