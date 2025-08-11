'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthForm } from '@/components/auth/AuthForm'
import { type LoginFormData } from '@/lib/auth/schemas'
import { toast } from 'sonner'

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(data: LoginFormData) {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        // Store auth token
        if (result.data?.token) {
          localStorage.setItem('auth-token', result.data.token)
        }
        
        toast.success('Successfully signed in!')
        
        // Redirect based on user role
        const role = result.data?.user?.role
        switch (role) {
          case 'admin':
            router.push('/admin')
            break
          case 'mentor':
            router.push('/profile')
            break
          case 'mentee':
            router.push('/matches')
            break
          default:
            router.push('/profile')
        }
      } else {
        toast.error(result.error?.message || 'Invalid credentials')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error('An error occurred during sign in')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthForm 
      mode="login"
      onSubmit={handleLogin}
      isLoading={isLoading}
    />
  )
}
