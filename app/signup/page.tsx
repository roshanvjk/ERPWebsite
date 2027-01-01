import { AuthPanel } from "@/components/auth/auth-panel"
import { SignupForm } from "@/components/auth/signup-form"

export default function SignupPage() {
  return (
    <AuthPanel title="Sign Up" actionHref="/" actionLabel="Sign In">
      <SignupForm />
    </AuthPanel>
  )
}
