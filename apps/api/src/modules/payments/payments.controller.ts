import { Controller, Get } from "@nestjs/common";

import { CurrentUserId } from "@/common/decorators/current-user-id.decorator.js";

import { PaymentsService } from "./payments.service.js";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get("cards")
  listSavedCards(@CurrentUserId() userId: string) {
    return this.paymentsService.listSavedCards(userId);
  }
}
