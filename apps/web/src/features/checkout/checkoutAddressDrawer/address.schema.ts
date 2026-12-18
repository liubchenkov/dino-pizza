import { z } from "zod";

import {
  ADDRESS_DETAIL_MAX_LENGTH,
  COURIER_COMMENT_MAX_LENGTH,
} from "./address.constants";

const addressDetailField = z
  .string()
  .trim()
  .max(
    ADDRESS_DETAIL_MAX_LENGTH,
    `Не больше ${ADDRESS_DETAIL_MAX_LENGTH} символов`,
  );

export const addressDetailsSchema = z.object({
  entrance: addressDetailField,
  doorCode: addressDetailField,
  floor: addressDetailField,
  apartment: addressDetailField,
  courierComment: z
    .string()
    .trim()
    .max(
      COURIER_COMMENT_MAX_LENGTH,
      `Не больше ${COURIER_COMMENT_MAX_LENGTH} символов`,
    ),
});

export type AddressDetailsValues = z.infer<typeof addressDetailsSchema>;
