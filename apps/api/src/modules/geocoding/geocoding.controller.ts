import { Controller, Get, Query } from "@nestjs/common";

import { ReverseGeocodeQueryDto } from "./dto/reverse-geocode-query.dto.js";
import { GeocodingService } from "./geocoding.service.js";

@Controller("geocoding")
export class GeocodingController {
  constructor(private readonly geocodingService: GeocodingService) {}

  @Get("reverse")
  reverse(@Query() query: ReverseGeocodeQueryDto) {
    return this.geocodingService.reverse(query);
  }
}
