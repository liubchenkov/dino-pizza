/** POST /api/auth/register, POST /api/auth/login, GET /api/auth/me */
export interface UserResponse {
  id: string;
  email: string;
  firstname: string;
  middlename: string | null;
  lastname: string | null;
  phone: string | null;
  city: string | null;
  avatarUrl: string | null;
}
