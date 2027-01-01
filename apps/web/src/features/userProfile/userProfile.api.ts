import type { KyInstance } from "ky";

import { http } from "@/shared/api/http.api";

import type { UpdateProfileRequest, User } from "./userProfile.types";

export class UserProfileApi {
  private readonly http: KyInstance;

  constructor(httpClient: KyInstance) {
    this.http = httpClient;
  }

  updateProfile(json: UpdateProfileRequest) {
    return this.http.put("users/me/profile", { json }).json<User>();
  }
}

export const userProfileApi = new UserProfileApi(http);
