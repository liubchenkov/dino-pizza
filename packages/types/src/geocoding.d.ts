export interface GeocodedAddressResponse {
  city: string;
  street: string;
  house: string;
}

/** GET /api/geocoding/reverse */
export interface ReverseGeocodeResponse {
  address: GeocodedAddressResponse | null;
}
