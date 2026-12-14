import { Navbar } from "@/components/marketing/navbar"
import { Benefits, Features, FinalCta, Hero, HowItWorks, LogoCloud, Testimonial } from "@/components/marketing/sections"
import { Pricing } from "@/components/marketing/pricing"
import { Footer } from "@/components/marketing/footer"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <LogoCloud />
        <Features />
        <HowItWorks />
        <Benefits />
        <Testimonial />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
