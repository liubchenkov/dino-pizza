import { serialize } from "@mikro-orm/core";
import { plainToInstance } from "class-transformer";

import { OrderPaymentResponseDto } from "./dto/order-payment-response.dto.js";
import { OrderResponseDto } from "./dto/order-response.dto.js";
import { PlaceOrderResponseDto } from "./dto/place-order-response.dto.js";
import type { Order } from "./entities/order.entity.js";
import type { OrderWithItems } from "./orders.repository.js";

export class OrderMapper {
  static toResponse(order: OrderWithItems): OrderResponseDto {
    return plainToInstance(
      OrderResponseDto,
      serialize(order, { populate: ["items.variant.product"] }),
      { excludeExtraneousValues: true },
    );
  }

  static toResponseArray(orders: OrderWithItems[]): OrderResponseDto[] {
    return plainToInstance(
      OrderResponseDto,
      serialize(orders, { populate: ["items.variant.product"] }),
      { excludeExtraneousValues: true },
    );
  }

  static toPaymentResponse(
    order: Order,
    clientSecret: string,
  ): OrderPaymentResponseDto {
    return plainToInstance(
      OrderPaymentResponseDto,
      { amount: order.totalPrice, clientSecret },
      { excludeExtraneousValues: true },
    );
  }

  static toPlaceOrderResponse(order: Order): PlaceOrderResponseDto {
    return plainToInstance(PlaceOrderResponseDto, serialize(order), {
      excludeExtraneousValues: true,
    });
  }
}
