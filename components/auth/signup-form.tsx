"use client"

import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { notifyError, notifySuccess } from "@/components/ui/toast"
import { fieldErrors, signupSchema } from "@/lib/auth-schema"

export function SignupForm() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = signupSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      confirmPassword: form.get("confirmPassword"),
    })

    if (!result.success) {
      const nextErrors = fieldErrors(result.error)
      setErrors(nextErrors)
      notifyError("Check your details", Object.values(nextErrors)[0])
      return
    }

    setErrors({})
    setPending(true)

    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result.data),
    })
    const payload = await response.json()
    setPending(false)

    if (!response.ok) {
      notifyError("Sign up failed", payload.message ?? "Could not create account")
      return
    }

    notifySuccess("Account created", "Sign in with your email and password.")
    router.push("/")
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-1.5">
        <Input
          name="name"
          placeholder="Full name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          className="h-12 rounded-full border border-white/15 bg-[#0b1220] px-4 text-zinc-100 placeholder:text-zinc-400 dark:bg-[#0b1220] dark:text-zinc-100"
        />
        {errors.name ? (
          <p className="px-2 text-xs text-red-500">{errors.name}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Input
          name="email"
          type="email"
          placeholder="Email"
          autoComplete="email"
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
            autoComplete="new-password"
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

      <div className="flex flex-col gap-1.5">
        <Input
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          placeholder="Confirm password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          className="h-12 rounded-full border border-white/15 bg-[#0b1220] px-4 text-zinc-100 placeholder:text-zinc-400 dark:bg-[#0b1220] dark:text-zinc-100"
        />
        {errors.confirmPassword ? (
          <p className="px-2 text-xs text-red-500">{errors.confirmPassword}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="mt-2 h-12 rounded-full bg-[#0f2744] text-white hover:bg-[#16365c]"
      >
        {pending ? "Creating account..." : "Sign Up"}
      </Button>
    </form>
  )
}
