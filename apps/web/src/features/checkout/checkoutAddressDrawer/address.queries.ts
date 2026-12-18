import { queryOptions } from "@tanstack/react-query";

import { addressApi } from "./address.api";
import type { MapPoint } from "./address.types";

export const ADDRESS_QUERIES = {
  all: () => ["address"] as const,

  reverse: (point: MapPoint) =>
    queryOptions({
      queryKey: [
        ...ADDRESS_QUERIES.all(),
        "reverse",
        point.latitude,
        point.longitude,
      ] as const,
      queryFn: () => addressApi.reverseGeocode(point),
      staleTime: Infinity,
    }),
};
