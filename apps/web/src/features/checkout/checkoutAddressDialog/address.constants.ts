import type { MapPoint } from "./address.types";

export const DEFAULT_MAP_CENTER: MapPoint = {
  latitude: 52.2297,
  longitude: 21.0122,
};

export const MAP_ZOOM = 16;

export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

export const REVERSE_GEOCODE_DEBOUNCE_MS = 400;

export const MAP_POINT_DECIMALS = 6;

export const ADDRESS_DETAIL_MAX_LENGTH = 20;

export const COURIER_COMMENT_MAX_LENGTH = 500;

export const GEOLOCATION_TIMEOUT_MS = 10_000;
