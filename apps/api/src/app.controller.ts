import { Controller, Get } from "@nestjs/common";
import { HealthCheck, HealthCheckService } from "@nestjs/terminus";

import { Public } from "@/common/decorators/public.decorator.js";
import { DatabaseHealthIndicator } from "@/database/database.health.js";

import { AppService } from "./app.service.js";

@Public()
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly healthCheck: HealthCheckService,
    private readonly database: DatabaseHealthIndicator,
  ) {}

  @Get("health")
  getHealth(): { status: string } {
    return this.appService.getHealth();
  }

  @Get("ready")
  @HealthCheck()
  getReadiness() {
    return this.healthCheck.check([() => this.database.check("database")]);
  }
}
