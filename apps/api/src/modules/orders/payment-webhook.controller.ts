import {
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  type RawBodyRequest,
  Req,
} from "@nestjs/common";
import type { Request } from "express";

import { Public } from "@/common/decorators/public.decorator.js";

import { OrdersService } from "./orders.service.js";

@Public()
@Controller("payments")
export class PaymentWebhookController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post("webhook")
  @HttpCode(HttpStatus.OK)
  handleWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Headers("stripe-signature") signature: string | undefined,
  ): Promise<void> {
    return this.ordersService.handlePaymentWebhook(request.rawBody, signature);
  }
}
