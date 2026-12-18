import { Navbar } from "@/components/marketing/navbar"
import { Benefits, Features, FinalCta, Hero, HowItWorks } from "@/components/marketing/sections"
import { Footer } from "@/components/marketing/footer"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <Benefits />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
