import { Migration } from '@mikro-orm/migrations';

export class Migration20261226220000 extends Migration {
  override name = 'Migration20261226220000';

  override up(): void {
    this.addSql(`alter table "orders" drop constraint "orders_status_check",
      add constraint "orders_status_check" check ("status" in ('pending_payment', 'paid', 'payment_failed', 'preparing', 'delivering', 'delivered', 'cancelled'));`);
  }

  override down(): void {
    // Refuse to lose fulfillment or cancellation data on rollback.
    this.addSql(`alter table "orders" drop constraint "orders_status_check",
      add constraint "orders_status_check" check ("status" in ('pending_payment', 'paid', 'payment_failed'));`);
  }
}
