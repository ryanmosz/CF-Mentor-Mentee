'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthForm } from '@/components/auth/AuthForm'
import { type SignupFormData } from '@/lib/auth/schemas'
import { toast } from 'sonner'

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  async function handleSignup(data: SignupFormData) {
    setIsLoading(true)
    
    try {
      // First validate email with Airtable
      const validateResponse = await fetch('/api/auth/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: data.email }),
      })

      const validateResult = await validateResponse.json()

      if (!validateResponse.ok || !validateResult.success) {
        toast.error(validateResult.error?.message || 'Email validation failed')
        return
      }

      // Then create the account
      const signupResponse = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          role: data.role,
        }),
      })

      const signupResult = await signupResponse.json()

      if (signupResponse.ok && signupResult.success) {
        // Store auth token
        if (signupResult.data?.token) {
          localStorage.setItem('auth-token', signupResult.data.token)
        }
        
        toast.success('Account created successfully!')
        
        // Redirect to profile setup
        router.push('/profile/setup')
      } else {
        toast.error(signupResult.error?.message || 'Failed to create account')
      }
    } catch (error) {
      console.error('Signup error:', error)
      toast.error('An error occurred during account creation')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthForm 
      mode="signup"
      onSubmit={handleSignup}
      isLoading={isLoading}
    />
  )
}
