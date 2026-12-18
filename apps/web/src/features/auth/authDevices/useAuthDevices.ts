"use client";

import { useState } from "react";

import { AUTH_DEVICES_MOCK } from "./constants/authDevicesMock";

export function useAuthDevices() {
  const [devices, setDevices] = useState(AUTH_DEVICES_MOCK);

  const currentDevice = devices.find((device) => device.isCurrent);
  const otherDevices = devices.filter((device) => !device.isCurrent);

  const revokeDevice = (deviceId: string) =>
    setDevices((previousDevices) =>
      previousDevices.filter((device) => device.id !== deviceId),
    );

  const revokeOtherDevices = () =>
    setDevices((previousDevices) =>
      previousDevices.filter((device) => device.isCurrent),
    );

  return {
    state: {
      currentDevice,
      otherDevices,
      hasOtherDevices: otherDevices.length > 0,
    },
    functions: {
      revokeDevice,
      revokeOtherDevices,
    },
  };
}
