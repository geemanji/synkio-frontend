 'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { signIn } from '../../libs/backend'
import { useAuth } from '../../contexts/AuthContext'
import { AuthService } from '../../libs/auth'

export default function LoginPage() {
  const router = useRouter()
  const { setUser } = useAuth()
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    consentGiven: false,
    phoneNumber: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value }
      if (isSignUp && field !== 'consentGiven') {
        const allFieldsFilled = updated.firstName && updated.lastName && updated.username && updated.email && updated.password && updated.confirmPassword
        if (!allFieldsFilled && updated.consentGiven) {
          updated.consentGiven = false
        }
      }
      return updated
    })
  }

  const handleSignIn = async () => {
    if ((!formData.email && !formData.username) || !formData.password) {
      toast.error('Please enter your email/username and password')
      return
    }

    setIsLoading(true)

    try {
      const response = await signIn({
        ...(formData.email && { email: formData.email }),
        ...(formData.username && { username: formData.username }),
        password: formData.password,
      })

      if (!response.success) {
        const errorMessage = response.error || 'Invalid email or password'
        toast.error(errorMessage)
        return
      }

      toast.success('Signed in successfully!')

      const user = AuthService.formatUserFromResponse(response.data)
      setUser(user)

      router.push('/chat')
    } catch (error) {
      console.error('Error signing in:', error)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        toast.error('Unable to connect to server. Please check your connection and try again.')
      } else {
        toast.error('Failed to sign in. Please check your credentials and try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateAccount = () => {
    router.push('/?action=signup')
  }

  return (
    <div className="bg-background-dark font-display text-white min-h-screen">
      <div className="relative flex min-h-screen w-full flex-col overflow-hidden">
        <header className="absolute top-0 left-0 right-0 z-10 px-4 sm:px-8 md:px-12 lg:px-20 py-5">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-6 text-white">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#clip0_6_535_login)">
                    <path
                      clipRule="evenodd"
                      d="M47.2426 24L24 47.2426L0.757355 24L24 0.757355L47.2426 24ZM12.2426 21H35.7574L24 9.24264L12.2426 21Z"
                      fill="currentColor"
                      fillRule="evenodd"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_6_535_login">
                      <rect fill="white" height="48" width="48" />
                    </clipPath>
                  </defs>
                </svg>
              </div>
              <h2 className="text-xl font-bold leading-tight tracking-[-0.015em] text-white">Synkio</h2>
            </div>
            <nav>
              <button
                className="text-sm font-medium leading-normal text-white hover:text-gray-300 transition-colors"
                onClick={() => router.push('/')}
              >
                What is Synkio?
              </button>
            </nav>
          </div>
        </header>

        <main className="flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Chat / Pay / Play orbit cards */}
            <div className="w-full h-full min-h-[420px] lg:min-h-[520px] flex items-center justify-center relative">
              <div className="relative w-full aspect-square max-w-lg">
                <div className="absolute -top-10 -left-10 w-48 h-48 bg-purple-500/20 dark:bg-purple-500/10 rounded-full blur-2xl" />
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/20 dark:bg-primary/10 rounded-full blur-2xl" />

                <div className="absolute top-[10%] left-[5%] -rotate-12 transition-transform hover:scale-110 hover:-rotate-6">
                  <div className="p-6 bg-black/40 backdrop-blur-lg rounded-xl shadow-lg border border-white/30">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-lime-400 rounded-full text-black text-lg font-bold">
                        C
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Chat</h3>
                        <p className="text-sm text-gray-400">Connect instantly</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-[15%] left-[20%] rotate-6 transition-transform hover:scale-110 hover:rotate-2">
                  <div className="p-6 bg-black/40 backdrop-blur-lg rounded-xl shadow-lg border border-white/30">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-cyan-400 rounded-full text-black text-lg font-bold">
                        P
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Pay</h3>
                        <p className="text-sm text-gray-400">Seamlessly &amp; securely</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute top-[20%] right-0 rotate-12 transition-transform hover:scale-110 hover:rotate-6">
                  <div className="p-6 bg-black/40 backdrop-blur-lg rounded-xl shadow-lg border border-white/30">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-amber-400 rounded-full text-black text-lg font-bold">
                        ▶
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Play</h3>
                        <p className="text-sm text-gray-400">Discover &amp; have fun</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 flex items-center justify-center bg-primary/10 dark:bg-primary/20 rounded-full backdrop-blur-sm">
                    <div className="w-32 h-32 flex items-center justify-center bg-primary rounded-full shadow-2xl shadow-primary/40">
                      <div className="w-16 h-16 text-white">
                        <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                          <g clipPath="url(#clip0_6_535_center)">
                            <path
                              clipRule="evenodd"
                              d="M47.2426 24L24 47.2426L0.757355 24L24 0.757355L47.2426 24ZM12.2426 21H35.7574L24 9.24264L12.2426 21Z"
                              fill="currentColor"
                              fillRule="evenodd"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_6_535_center">
                              <rect fill="white" height="48" width="48" />
                            </clipPath>
                          </defs>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Auth / onboarding actions */}
            <div className="w-full flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="w-full max-w-md flex flex-col gap-8 lg:pr-4">
                <div className="flex flex-col gap-2">
                  <h1 className="text-4xl md:text-5xl font-extrabold leading-tight tracking-[-0.04em] text-white">
                    Get Started.
                  </h1>
                  <p className="text-base md:text-lg text-gray-300">
                    Join a new universe of chat, payments, and fun. It&apos;s free.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="text-sm font-medium text-gray-400">Sign up in seconds</p>
                  <div className="grid grid-cols-3 gap-3">
                    {['G', 'f', 't'].map((label, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={handleCreateAccount}
                        className="h-12 flex items-center justify-center bg-gray-800 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors text-lg font-semibold"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <hr className="flex-grow border-gray-700" />
                  <span className="text-sm text-gray-500">OR</span>
                  <hr className="flex-grow border-gray-700" />
                </div>

                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleSignIn()
                  }}
                >
                  <input
                    type="text"
                    value={formData.email || formData.username || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Email or Username"
                    className="w-full h-12 px-4 bg-slate-900/80 border border-slate-800 focus:border-[#4f46e5] focus:ring-0 rounded-full text-sm md:text-base transition-colors placeholder:text-slate-500"
                  />
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      placeholder="Password"
                      className="w-full h-12 px-4 pr-10 bg-slate-900/80 border border-slate-800 focus:border-[#4f46e5] focus:ring-0 rounded-full text-sm md:text-base transition-colors placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={(!formData.email && !formData.username) || !formData.password || isLoading}
                      className="flex-1 h-12 px-5 flex items-center justify-center bg-slate-900 border border-slate-700 text-white text-base font-bold rounded-full transition-transform hover:scale-[1.02] hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? 'Signing In…' : 'Log In'}
                    </button>
                  </div>
                </form>

                <div className="flex flex-col gap-4 items-center lg:items-start">
                  <p className="text-sm text-gray-400">
                    New here?{' '}
                    <button
                      type="button"
                      onClick={handleCreateAccount}
                      className="font-semibold text-primary hover:underline"
                    >
                      Create an account
                    </button>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                  <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-2xl">
                    <span className="text-primary text-xl">💬</span>
                    <span className="text-sm font-semibold">Chat &amp; Connect</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-2xl">
                    <span className="text-primary text-xl">⚡</span>
                    <span className="text-sm font-semibold">Instant Payments</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-2xl">
                    <span className="text-primary text-xl">🛒</span>
                    <span className="text-sm font-semibold">Explore Market</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}