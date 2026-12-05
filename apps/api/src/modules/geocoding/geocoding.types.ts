export type NominatimAddress = {
  city?: string;
  town?: string;
  village?: string;
  road?: string;
  house_number?: string;
};

export type NominatimReverseResult = {
  error?: string;
  address?: NominatimAddress;
};

export type GeoPoint = {
  latitude: number;
  longitude: number;
};
