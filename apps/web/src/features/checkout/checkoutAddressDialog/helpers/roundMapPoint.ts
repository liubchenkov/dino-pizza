import { MAP_POINT_DECIMALS } from "../address.constants";
import type { MapPoint } from "../address.types";

export function roundMapPoint({ latitude, longitude }: MapPoint): MapPoint {
  return {
    latitude: Number(latitude.toFixed(MAP_POINT_DECIMALS)),
    longitude: Number(longitude.toFixed(MAP_POINT_DECIMALS)),
  };
}
