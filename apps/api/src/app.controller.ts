import { Controller, Get } from "@nestjs/common";

import { Public } from "@/common/decorators/public.decorator.js";

import { AppService } from "./app.service.js";

@Public()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get("health")
  getHealth(): { status: string } {
    return this.appService.getHealth();
  }
}
