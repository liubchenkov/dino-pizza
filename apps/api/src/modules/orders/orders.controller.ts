import { Body, Controller, Get, HttpCode, Param, Post } from "@nestjs/common";

import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";

import { OrderParamsDto } from "./dto/order-params.dto.js";
import { PlaceOrderDto } from "./dto/place-order.dto.js";
import { OrdersService } from "./orders.service.js";

@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  placeOrder(@CurrentUserId() userId: string, @Body() dto: PlaceOrderDto) {
    return this.ordersService.placeOrder(userId, dto);
  }

  @Get()
  getOrders(@CurrentUserId() userId: string) {
    return this.ordersService.getOrders(userId);
  }

  @Get(":orderId")
  getOrder(@CurrentUserId() userId: string, @Param() params: OrderParamsDto) {
    return this.ordersService.getOrder(userId, params.orderId);
  }

  @Post(":orderId/cancel")
  @HttpCode(204)
  cancelOrder(
    @CurrentUserId() userId: string,
    @Param() params: OrderParamsDto,
  ) {
    return this.ordersService.cancelOrder(userId, params.orderId);
  }

  @Get(":orderId/payment")
  getOrderPayment(
    @CurrentUserId() userId: string,
    @Param() params: OrderParamsDto,
  ) {
    return this.ordersService.getOrderPayment(userId, params.orderId);
  }
}
