export interface SavedAddressResponse {
  city: string;
  street: string;
  house: string;
  latitude: number;
  longitude: number;
  entrance: string | null;
  doorCode: string | null;
  floor: string | null;
  apartment: string | null;
  courierComment: string | null;
}

/** POST /api/auth/register, POST /api/auth/login, GET /api/auth/me */
export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  city: string | null;
  avatarUrl: string | null;
  address: SavedAddressResponse | null;
}

/** PUT /api/users/me/address */
export interface SaveAddressRequest {
  city: string;
  street: string;
  house: string;
  latitude: number;
  longitude: number;
  entrance?: string;
  doorCode?: string;
  floor?: string;
  apartment?: string;
  courierComment?: string;
}

/** PUT /api/users/me/profile */
export interface UpdateProfileRequest {
  firstName: string;
  email: string;
  phone?: string;
}
