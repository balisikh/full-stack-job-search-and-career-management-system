import { AuthForm } from "@/components/auth-form";
import { loginUser } from "@/app/actions/auth";

export default function LoginPage() {
  return <AuthForm mode="login" action={loginUser} />;
}