import { Migration } from '@mikro-orm/migrations';

export class Migration20261128191231 extends Migration {

  override name = 'Migration20261128191231';

  override up(): void | Promise<void> {
    this.addSql(`create table "orders" ("id" uuid not null, "user_id" uuid not null, "status" text not null default 'pending_payment', "total_price" int not null, "phone" varchar(255) not null, "address_street" varchar(255) not null, "address_house" varchar(255) not null, "address_apartment" varchar(255) null, "address_courier_comment" text null, "created_at" timestamptz not null, primary key ("id"));`);
    this.addSql(`create index "orders_user_id_index" on "orders" ("user_id");`);

    this.addSql(`create table "order_items" ("id" uuid not null, "order_id" uuid not null, "product_size_id" uuid null, "name" varchar(255) not null, "size" varchar(255) not null, "unit_price" int not null, "quantity" int not null, primary key ("id"));`);
    this.addSql(`create index "order_items_order_id_index" on "order_items" ("order_id");`);

    this.addSql(`alter table "orders" add constraint "orders_user_id_foreign" foreign key ("user_id") references "users" ("id");`);
    this.addSql(`alter table "orders" add constraint "orders_status_check" check ("status" in ('pending_payment', 'paid', 'payment_failed'));`);

    this.addSql(`alter table "order_items" add constraint "order_items_order_id_foreign" foreign key ("order_id") references "orders" ("id") on delete cascade;`);
    this.addSql(`alter table "order_items" add constraint "order_items_product_size_id_foreign" foreign key ("product_size_id") references "product_sizes" ("id") on delete set null;`);
    this.addSql(`alter table "order_items" add constraint "order_items_check" check (quantity > 0);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "order_items" drop constraint "order_items_order_id_foreign";`);

    this.addSql(`drop table if exists "orders" cascade;`);
    this.addSql(`drop table if exists "order_items" cascade;`);
  }

}
