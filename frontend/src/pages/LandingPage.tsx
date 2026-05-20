import Navbar from '@/components/common/navbar'
import Footer from '@/components/common/footer'
import { HeroSection } from '@/components/landing/HeroSection'
import { FeaturesSection } from '@/components/landing/FeaturesSection'
import { HowItWorksSection } from '@/components/landing/HowItWorksSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import { CtaSection } from '@/components/landing/CtaSection'
import { authClient } from '@/lib/auth-client'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'

const LandingPage = () => {
  const navigate = useNavigate()
  const { data } = authClient.useSession();
  const user = data?.user;


  useEffect(() => {
    if (user) {
      navigate('/problems')
    }
  })


  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  )
}

export default LandingPage