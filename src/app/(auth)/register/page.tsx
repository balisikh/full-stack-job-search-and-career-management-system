import { AuthForm } from "@/components/auth-form";
import { registerUser } from "@/app/actions/auth";

export default function RegisterPage() {
  return <AuthForm mode="register" action={registerUser} />;
}