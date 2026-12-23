import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return <Suspense><LoginForm admin /></Suspense>;
}
