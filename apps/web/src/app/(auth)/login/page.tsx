import type { Metadata } from "next";

import { LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Вход — Dino Pizza",
};

export default function LoginPage() {
  return <LoginForm />;
}
