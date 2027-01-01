"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import {
  useCurrentUser,
  useRedirectToLogin,
  useSetCurrentUser,
} from "@/features/auth";

import { addressApi } from "./address.api";
import {
  DEFAULT_MAP_CENTER,
  REVERSE_GEOCODE_DEBOUNCE_MS,
} from "./address.constants";
import { ADDRESS_QUERIES } from "./address.queries";
import {
  type AddressDetailsValues,
  addressDetailsSchema,
} from "./address.schema";
import type { MapPoint, SaveAddressRequest } from "./address.types";
import { createSaveAddressRequest } from "./helpers/createSaveAddressRequest";
import { formatAddressLine } from "./helpers/formatAddressLine";
import { getAddressDetailsValues } from "./helpers/getAddressDetailsValues";
import { roundMapPoint } from "./helpers/roundMapPoint";

export function useCheckoutAddressDialog() {
  const user = useCurrentUser();
  const setCurrentUser = useSetCurrentUser();
  const redirectToLogin = useRedirectToLogin();

  const [open, setOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState<MapPoint>(DEFAULT_MAP_CENTER);
  const [geocodePoint, setGeocodePoint] =
    useState<MapPoint>(DEFAULT_MAP_CENTER);
  const [isAddressCleared, setIsAddressCleared] = useState(false);
  const geocodeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(geocodeTimerRef.current), []);

  const reverseQuery = useQuery({
    ...ADDRESS_QUERIES.reverse(geocodePoint),
    enabled: open,
  });

  const addressDetailsForm = useForm<AddressDetailsValues>({
    resolver: zodResolver(addressDetailsSchema),
    defaultValues: getAddressDetailsValues(null),
  });

  const saveAddressMutation = useMutation({
    mutationFn: (body: SaveAddressRequest) => addressApi.saveAddress(body),
    onSuccess: (updatedUser) => {
      setCurrentUser(updatedUser);
      setOpen(false);
    },
  });

  const isGeocoding =
    mapCenter.latitude !== geocodePoint.latitude ||
    mapCenter.longitude !== geocodePoint.longitude ||
    reverseQuery.isFetching;
  const geocodedAddress =
    isGeocoding || isAddressCleared
      ? null
      : (reverseQuery.data?.address ?? null);
  const isHouseNotFound =
    !isGeocoding && !isAddressCleared && reverseQuery.data?.address === null;

  const onOpenChange = (nextOpen: boolean) => {
    if (nextOpen && user === null) {
      redirectToLogin();
      return;
    }

    if (nextOpen) {
      const savedAddress = user?.address ?? null;
      const startPoint = savedAddress
        ? roundMapPoint(savedAddress)
        : DEFAULT_MAP_CENTER;

      clearTimeout(geocodeTimerRef.current);
      setMapCenter(startPoint);
      setGeocodePoint(startPoint);
      setIsAddressCleared(false);
      addressDetailsForm.reset(getAddressDetailsValues(savedAddress));
      saveAddressMutation.reset();
    }

    setOpen(nextOpen);
  };

  const onMapMoveEnd = (point: MapPoint) => {
    const nextCenter = roundMapPoint(point);

    setMapCenter(nextCenter);
    setIsAddressCleared(false);
    clearTimeout(geocodeTimerRef.current);
    geocodeTimerRef.current = setTimeout(
      () => setGeocodePoint(nextCenter),
      REVERSE_GEOCODE_DEBOUNCE_MS,
    );
  };

  const submitAddress = addressDetailsForm.handleSubmit((details) => {
    if (!geocodedAddress) {
      return;
    }

    saveAddressMutation.mutate(
      createSaveAddressRequest(geocodePoint, geocodedAddress, details),
    );
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.stopPropagation();
    void submitAddress(event);
  };

  return {
    form: addressDetailsForm,
    state: {
      open,
      mapCenter,
      addressLine: geocodedAddress ? formatAddressLine(geocodedAddress) : "",
      isGeocoding,
      isHouseNotFound,
      isGeocodeFailed: reverseQuery.isError,
      canSave:
        geocodedAddress !== null &&
        !saveAddressMutation.isPending &&
        !saveAddressMutation.isSuccess,
      isSaving: saveAddressMutation.isPending,
      isSaveFailed: saveAddressMutation.isError,
    },
    functions: {
      onOpenChange,
      onMapMoveEnd,
      clearAddress: () => setIsAddressCleared(true),
      onSubmit,
    },
  };
}
