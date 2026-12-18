import { BadGatewayException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { ReverseGeocodeResponseDto } from "./dto/reverse-geocode-response.dto.js";
import {
  NOMINATIM_MIN_INTERVAL_MS,
  NOMINATIM_TIMEOUT_MS,
  REVERSE_CACHE_COORDINATE_DECIMALS,
  REVERSE_CACHE_MAX_ENTRIES,
} from "./geocoding.constants.js";
import { GeocodingMapper } from "./geocoding.mapper.js";
import type { GeoPoint, NominatimReverseResult } from "./geocoding.types.js";

@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);
  private readonly reverseCache = new Map<string, ReverseGeocodeResponseDto>();
  private nextNominatimRequestAt = 0;

  constructor(
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  async reverse(point: GeoPoint): Promise<ReverseGeocodeResponseDto> {
    const cacheKey = toCacheKey(point);
    const cached = this.reverseCache.get(cacheKey);

    if (cached) {
      return cached;
    }

    const result = await this.fetchReverse(point);
    const response = GeocodingMapper.toReverseResponse(result);
    this.remember(cacheKey, response);

    return response;
  }

  private async fetchReverse(point: GeoPoint): Promise<NominatimReverseResult> {
    await this.waitForNominatimSlot();

    const url = new URL(
      "/reverse",
      this.config.get("NOMINATIM_BASE_URL", { infer: true }),
    );
    url.search = new URLSearchParams({
      format: "jsonv2",
      lat: String(point.latitude),
      lon: String(point.longitude),
      zoom: "18",
      layer: "address",
      addressdetails: "1",
    }).toString();

    const startedAt = Date.now();
    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          "User-Agent": this.config.get("NOMINATIM_USER_AGENT", {
            infer: true,
          }),
        },
        signal: AbortSignal.timeout(NOMINATIM_TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.warn(
        { err: error, responseTime: Date.now() - startedAt },
        "Nominatim is unreachable",
      );
      throw new BadGatewayException("Geocoding service is unreachable", {
        cause: error,
      });
    }

    if (!response.ok) {
      this.logger.warn(
        { status: response.status, responseTime: Date.now() - startedAt },
        "Nominatim responded with an error",
      );
      throw new BadGatewayException(
        `Geocoding service responded with ${response.status}`,
      );
    }

    return (await response.json()) as NominatimReverseResult;
  }

  private async waitForNominatimSlot(): Promise<void> {
    const now = Date.now();
    const requestAt = Math.max(now, this.nextNominatimRequestAt);
    this.nextNominatimRequestAt = requestAt + NOMINATIM_MIN_INTERVAL_MS;

    if (requestAt > now) {
      await new Promise((resolve) => setTimeout(resolve, requestAt - now));
    }
  }

  private remember(cacheKey: string, response: ReverseGeocodeResponseDto) {
    if (this.reverseCache.size >= REVERSE_CACHE_MAX_ENTRIES) {
      const oldestKey = this.reverseCache.keys().next().value;
      if (oldestKey !== undefined) {
        this.reverseCache.delete(oldestKey);
      }
    }

    this.reverseCache.set(cacheKey, response);
  }
}

function toCacheKey({ latitude, longitude }: GeoPoint): string {
  return [latitude, longitude]
    .map((coordinate) => coordinate.toFixed(REVERSE_CACHE_COORDINATE_DECIMALS))
    .join(",");
}
