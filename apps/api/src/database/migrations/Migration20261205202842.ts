import { Migration } from '@mikro-orm/migrations';

export class Migration20261205202842 extends Migration {

  override name = 'Migration20261205202842';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add "address_city" varchar(255) null, add "address_street" varchar(255) null, add "address_house" varchar(255) null, add "address_latitude" double precision null, add "address_longitude" double precision null, add "address_entrance" varchar(255) null, add "address_door_code" varchar(255) null, add "address_floor" varchar(255) null, add "address_apartment" varchar(255) null, add "address_courier_comment" text null;`);

    this.addSql(`alter table "orders" add "address_city" varchar(255) not null default 'Warszawa', add "address_entrance" varchar(255) null, add "address_door_code" varchar(255) null, add "address_floor" varchar(255) null;`);

    this.addSql(`alter table "orders" alter column "address_city" drop default;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "orders" drop column "address_city", drop column "address_entrance", drop column "address_door_code", drop column "address_floor";`);

    this.addSql(`alter table "users" drop column "address_city", drop column "address_street", drop column "address_house", drop column "address_latitude", drop column "address_longitude", drop column "address_entrance", drop column "address_door_code", drop column "address_floor", drop column "address_apartment", drop column "address_courier_comment";`);
  }

}
