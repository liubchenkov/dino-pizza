"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { setWorkerUrl } from "maplibre-gl";
import { AttributionControl, Map } from "react-map-gl/maplibre";

import { MAP_STYLE_URL, MAP_ZOOM } from "../address.constants";
import type { MapPoint } from "../address.types";
import { CheckoutAddressMapControls } from "./CheckoutAddressMapControls";
import { CheckoutAddressPin } from "./CheckoutAddressPin";

setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
);

type CheckoutAddressMapProps = {
  initialCenter: MapPoint;
  onMoveEnd: (point: MapPoint) => void;
};

export function CheckoutAddressMap({
  initialCenter,
  onMoveEnd,
}: CheckoutAddressMapProps) {
  return (
    <div className="relative size-full">
      <Map
        initialViewState={{ ...initialCenter, zoom: MAP_ZOOM }}
        mapStyle={MAP_STYLE_URL}
        onMoveEnd={({ viewState }) =>
          onMoveEnd({
            latitude: viewState.latitude,
            longitude: viewState.longitude,
          })
        }
        attributionControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <AttributionControl position="bottom-right" compact />
        <CheckoutAddressMapControls />
      </Map>
      <CheckoutAddressPin />
    </div>
  );
}
