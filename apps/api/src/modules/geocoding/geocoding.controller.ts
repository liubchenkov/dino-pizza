import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";

import { ReverseGeocodeQueryDto } from "./dto/reverse-geocode-query.dto.js";
import { GeocodingService } from "./geocoding.service.js";

@Controller("geocoding")
export class GeocodingController {
  constructor(private readonly geocodingService: GeocodingService) {}

  @Get("reverse")
  @UseGuards(ThrottlerGuard)
  reverse(@Query() query: ReverseGeocodeQueryDto) {
    return this.geocodingService.reverse(query);
  }
}
