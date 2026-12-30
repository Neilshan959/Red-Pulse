
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../../services/appContext'
import type { UserRole } from '../../types'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const { loginWithSupabase } = useApp()
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const goToWorkspace = (role: UserRole) => {
    const paths: Record<UserRole, string> = {
      hospital: '/hospital/dashboard',
      blood_bank: '/blood-bank/dashboard',
      donor: '/donor/dashboard',
      admin: '/admin/dashboard',
    }

    navigate(paths[role])
  }

  const onSubmit = async (data: LoginFormValues) => {
    setLoginError('')

    try {
      const user = await loginWithSupabase(
        data.email,
        data.password
      )

      goToWorkspace(user.role)
    } catch (error) {
      console.error('Login failed:', error)

      setLoginError(
        error instanceof Error
          ? error.message
          : 'Login failed. Please check your credentials.'
      )
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-xs font-bold tracking-widest text-[#c62828] uppercase">
          REDPULSE ACCOUNT
        </p>

        <h1 className="mt-2 font-heading text-3xl font-extrabold text-[#172b4d]">
          Sign in to your REDPULSE workspace
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Sign in using your registered email address and password.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-heading text-lg font-bold text-[#172b4d]">
          Sign in with email
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email
            </label>

            <input
              type="email"
              {...register('email')}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
            />

            {errors.email && (
              <p className="mt-1 text-xs text-[#c62828]">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Password
            </label>

            <input
              type="password"
              {...register('password')}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#c62828] focus:outline-none focus:ring-2 focus:ring-[#c62828]/15"
            />

            {errors.password && (
              <p className="mt-1 text-xs text-[#c62828]">
                {errors.password.message}
              </p>
            )}
          </div>

          {loginError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-[#c62828]">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#c62828] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a81d25] disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-600">
          Don&rsquo;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#c62828] hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  )
}
