'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import LandingPage from '../components/ui/LandingPage'
import OnboardingModal from '../components/OnboardingModal'
import LoadingFallback from '../components/ui/LoadingFallback'
import { useAuth } from '../contexts/AuthContext'

function LandingExperience() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated } = useAuth()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [isNewUser, setIsNewUser] = useState(true)
  const [showFeedback, setShowFeedback] = useState(false)

  useEffect(() => {
    const action = searchParams.get('action')
    if (action === 'signup') {
      setIsNewUser(true)
      setShowOnboarding(true)
      router.replace('/', { scroll: false })
    }
  }, [searchParams, router])

  useEffect(() => {
    if (isAuthenticated) {
      setShowFeedback(false)
    }
  }, [isAuthenticated])

  const routeToChat = () => {
    router.replace('/chat')
  }

  const handleOnboardingComplete = (userData: any) => {
    setShowOnboarding(false)

    const shouldPromptFeedback = !localStorage.getItem('linka_feedback_prompted')
    if (shouldPromptFeedback) {
      setTimeout(() => {
        setShowFeedback(true)
        localStorage.setItem('linka_feedback_prompted', 'true')
      }, 2000)
    }

    routeToChat()
  }

  const handleSignIn = (email: string) => {
    if (isAuthenticated) {
      routeToChat()
      return
    }

    setShowOnboarding(false)
    routeToChat()
  }

  const handleLandingAction = (action: string) => {
    if (action === 'sign-in') {
      router.push('/login')
      return
    }

    if (action === 'become-vendor') {
      setIsNewUser(true)
      setShowOnboarding(true)
      return
    }

    if (action === 'find-vendors') {
      router.push('/vendors')
      return
    }

    if (action === 'feedback') {
      setShowFeedback(true)
      return
    }

    if (action === 'go-to-chat') {
      if (isAuthenticated) {
        routeToChat()
      } else {
        router.push('/login')
      }
    }
  }

  if (showOnboarding) {
    return (
      <OnboardingModal
        onComplete={handleOnboardingComplete}
        onSignIn={handleSignIn}
        isNewUser={isNewUser}
        onClose={() => setShowOnboarding(false)}
      />
    )
  }

  return (
    <LandingPage
      onAction={handleLandingAction}
      showFeedback={showFeedback}
      onCloseFeedback={() => setShowFeedback(false)}
    />
  )
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <LandingExperience />
    </Suspense>
  )
}
