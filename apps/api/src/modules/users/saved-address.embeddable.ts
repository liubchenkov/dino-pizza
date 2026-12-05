import { Embeddable, Property } from "@mikro-orm/decorators/legacy";

@Embeddable()
export class SavedAddress {
  @Property({ type: "string" })
  city: string;

  @Property({ type: "string" })
  street: string;

  @Property({ type: "string" })
  house: string;

  @Property({ type: "double" })
  latitude: number;

  @Property({ type: "double" })
  longitude: number;

  @Property({ type: "string", nullable: true })
  entrance: string | null = null;

  @Property({ type: "string", nullable: true })
  doorCode: string | null = null;

  @Property({ type: "string", nullable: true })
  floor: string | null = null;

  @Property({ type: "string", nullable: true })
  apartment: string | null = null;

  @Property({ type: "text", nullable: true })
  courierComment: string | null = null;
}
