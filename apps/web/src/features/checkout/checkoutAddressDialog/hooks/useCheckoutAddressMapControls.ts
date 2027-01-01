"use client";

import { useState } from "react";
import { useMap } from "react-map-gl/maplibre";

import { GEOLOCATION_TIMEOUT_MS, MAP_ZOOM } from "../address.constants";

type LocationStatus = "idle" | "locating" | "failed";

export function useCheckoutAddressMapControls() {
  const { current: map } = useMap();
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");

  const locateUser = () => {
    if (!("geolocation" in navigator)) {
      setLocationStatus("failed");
      return;
    }

    setLocationStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocationStatus("idle");
        map?.flyTo({
          center: [coords.longitude, coords.latitude],
          zoom: MAP_ZOOM,
        });
      },
      () => setLocationStatus("failed"),
      { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS },
    );
  };

  return {
    state: {
      isLocating: locationStatus === "locating",
      isLocationFailed: locationStatus === "failed",
    },
    functions: {
      zoomIn: () => map?.zoomIn(),
      zoomOut: () => map?.zoomOut(),
      locateUser,
    },
  };
}
