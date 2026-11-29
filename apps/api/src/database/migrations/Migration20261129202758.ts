import { Migration } from '@mikro-orm/migrations';

export class Migration20261129202758 extends Migration {

  override name = 'Migration20261129202758';

  override up(): void | Promise<void> {
    this.addSql(`create table "payment_customers" ("user_id" uuid not null, "stripe_customer_id" varchar(255) not null, "created_at" timestamptz not null, primary key ("user_id"));`);
    this.addSql(`alter table "payment_customers" add constraint "payment_customers_stripe_customer_id_unique" unique ("stripe_customer_id");`);

    this.addSql(`alter table "payment_customers" add constraint "payment_customers_user_id_foreign" foreign key ("user_id") references "users" ("id") on update cascade on delete cascade;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "payment_customers" cascade;`);
  }

}
