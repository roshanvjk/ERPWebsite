"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, LogIn } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { notifyError, notifyInfo, notifySuccess } from "@/components/ui/toast"
import { useAuthStore } from "@/hooks"
import { fieldErrors, loginSchema } from "@/lib/auth-schema"

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const created = searchParams.get("created") === "1"
  const signIn = useAuthStore((state) => state.signIn)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (created) {
      notifySuccess(
        "Account created",
        "Sign in with your email and password.",
        "account-created"
      )
    }
  }, [created])

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = loginSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    })

    if (!result.success) {
      const nextErrors = fieldErrors(result.error)
      setErrors(nextErrors)
      notifyError("Check your details", Object.values(nextErrors)[0])
      return
    }

    setErrors({})
    setPending(true)

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    })
    const payload = await response.json()
    setPending(false)

    if (!response.ok) {
      notifyError("Sign in failed", payload.message ?? "Could not sign in")
      return
    }

    notifySuccess("Signed in", "Welcome back to Sago ERP.")
    signIn(payload.user)
    router.push("/")
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-1.5">
        <Input
          name="email"
          placeholder="Work email"
          autoComplete="username"
          aria-invalid={Boolean(errors.email)}
          className="h-12 rounded-full border border-white/15 bg-[#0b1220] px-4 text-zinc-100 placeholder:text-zinc-400 dark:bg-[#0b1220] dark:text-zinc-100"
        />
        {errors.email ? (
          <p className="px-2 text-xs text-red-500">{errors.email}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="relative">
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            className="h-12 rounded-full border border-white/15 bg-[#0b1220] px-4 pr-11 text-zinc-100 placeholder:text-zinc-400 dark:bg-[#0b1220] dark:text-zinc-100"
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((value) => !value)}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-zinc-400"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {errors.password ? (
          <p className="px-2 text-xs text-red-500">{errors.password}</p>
        ) : null}
      </div>

      <button
        type="button"
        className="w-fit text-sm text-sky-300 hover:text-sky-200"
        onClick={() =>
          notifyInfo("Password reset", "Password reset is not available yet.")
        }
      >
        Forgot password?
      </button>

      <Button
        type="submit"
        disabled={pending}
        className="mt-2 h-12 rounded-full bg-[#0f2744] text-white hover:bg-[#16365c]"
      >
        <LogIn className="size-4" />
        {pending ? "Signing in..." : "Sign In"}
      </Button>
    </form>
  )
}
