import type { Metadata } from "next";

import { LoginForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Вход — Khrumko Pizza",
};

export default function LoginPage() {
  return <LoginForm />;
}
