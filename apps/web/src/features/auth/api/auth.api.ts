import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

import type { LoginRequest, RegisterRequest, User } from "../auth.types";

export class AuthApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  register(values: RegisterRequest) {
    return this.http.post("auth/register", { json: values }).json<User>();
  }

  login(values: LoginRequest) {
    return this.http.post("auth/login", { json: values }).json<User>();
  }

  refresh() {
    return this.http.post("auth/refresh");
  }

  me() {
    return this.http.get("auth/me").json<User>();
  }

  async logout() {
    await this.http.post("auth/logout");
  }
}

export const authApi = new AuthApi(http);
