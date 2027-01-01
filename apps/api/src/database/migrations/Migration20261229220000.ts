import { Migration } from '@mikro-orm/migrations';

export class Migration20261229220000 extends Migration {
  override name = 'Migration20261229220000';

  override up(): void {
    this.addSql(`alter table "order_items" add column "cart_item_id" uuid null;`);
    this.addSql(`alter table "orders" drop constraint "orders_status_check";`);
    this.addSql(`update "orders" set "status" = 'preparing' where "status" = 'paid';`);
    this.addSql(`alter table "orders" add constraint "orders_status_check"
      check ("status" in ('pending_payment', 'payment_failed', 'preparing', 'delivering', 'delivered', 'cancelled'));`);
  }

  override down(): void {
    this.addSql(`alter table "orders" drop constraint "orders_status_check",
      add constraint "orders_status_check" check ("status" in ('pending_payment', 'paid', 'payment_failed', 'preparing', 'delivering', 'delivered', 'cancelled'));`);
    this.addSql(`alter table "order_items" drop column "cart_item_id";`);
  }
}
