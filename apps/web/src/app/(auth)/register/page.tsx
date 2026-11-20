import type { Metadata } from "next";

import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Регистрация — Khrumko Pizza",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
