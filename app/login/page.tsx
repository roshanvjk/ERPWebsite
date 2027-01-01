import { AuthPanel } from "@/components/auth/auth-panel"
import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  return (
    <AuthPanel title="Sign in" actionHref="/signup" actionLabel="Create account">
      <LoginForm />
    </AuthPanel>
  )
}
