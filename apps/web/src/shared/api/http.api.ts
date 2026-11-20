import ky from "ky";

const prefix =
  typeof window === "undefined"
    ? (process.env.API_URL ?? "http://localhost:3000/api")
    : "/api";

export const http = ky.create({
  prefix,

  retry: 0,
});
