// Должно совпадать с SESSION_COOKIE_NAME в apps/api/src/modules/auth/auth.constants.ts
export const SESSION_COOKIE_NAME = "sid";

export const LOGIN_PATH = "/login";
export const REGISTER_PATH = "/register";
export const HOME_PATH = "/";

// Куда вернуть пользователя после входа (ставит proxy).
export const REDIRECT_PARAM = "next";
