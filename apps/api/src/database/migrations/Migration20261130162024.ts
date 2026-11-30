import { Migration } from '@mikro-orm/migrations';

export class Migration20261130162024 extends Migration {

  override name = 'Migration20261130162024';

  override up(): void | Promise<void> {
    this.addSql(`alter table "orders" add "stripe_payment_intent_id" varchar(255) null, add "paid_at" timestamptz null;`);
    this.addSql(`alter table "orders" add constraint "orders_stripe_payment_intent_id_unique" unique ("stripe_payment_intent_id");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "orders" drop constraint "orders_stripe_payment_intent_id_unique";`);
    this.addSql(`alter table "orders" drop column "stripe_payment_intent_id", drop column "paid_at";`);
  }

}
