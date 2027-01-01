/** POST /api/auth/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** POST /api/auth/register */
export interface RegisterRequest extends LoginRequest {
  firstName: string;
}
