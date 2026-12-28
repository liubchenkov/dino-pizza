import { Migration } from '@mikro-orm/migrations';

export class Migration20261224204123 extends Migration {

  override name = 'Migration20261224204123';

  override up(): void | Promise<void> {
    this.addSql(`delete from "products";`);

    this.addSql(`alter table "products" drop column "calories", drop column "carbohydrates", drop column "protein", drop column "total_fat";`);

    this.addSql(`alter table "product_variants" add "img" varchar(255) not null, add "weight" int not null, add "calories" double precision not null, add "protein" double precision null, add "total_fat" double precision null, add "carbohydrates" double precision not null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`delete from "products";`);

    this.addSql(`alter table "product_variants" drop column "img", drop column "weight", drop column "calories", drop column "protein", drop column "total_fat", drop column "carbohydrates";`);

    this.addSql(`alter table "products" add "calories" int not null, add "carbohydrates" varchar(255) not null, add "protein" varchar(255) not null, add "total_fat" varchar(255) not null;`);
  }

}
