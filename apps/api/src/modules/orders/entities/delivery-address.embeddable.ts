import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class DeliveryAddress {
  @Property({ type: "string" })
  street: string;

  @Property({ type: "string" })
  house: string;

  @Property({ type: "string", nullable: true })
  apartment: string | null = null;

  @Property({ type: "text", nullable: true })
  courierComment: string | null = null;
}
