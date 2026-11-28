import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import { OrderResponseDto } from "./dto/order-response.dto.js";
import { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import type { Order } from "./entities/order.entity.js";
import type { OrderWithItems } from "./order.repository.js";

export class OrderMapper {
  static toResponse(order: OrderWithItems): OrderResponseDto {
    return plainToInstance(
      OrderResponseDto,
      serialize(order, { populate: ["items"] }),
      { excludeExtraneousValues: true },
    );
  }

  static toPlaceOrderResponse(order: Order): PlaceOrderResponseDto {
    return plainToInstance(PlaceOrderResponseDto, serialize(order), {
      excludeExtraneousValues: true,
    });
  }
}
