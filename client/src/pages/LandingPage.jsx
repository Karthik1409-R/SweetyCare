import { useEffect, useRef } from "react";
import AboutSection from "../components/landing/AboutSection.jsx";
import BenefitsSection from "../components/landing/BenefitsSection.jsx";
import CTASection from "../components/landing/CTASection.jsx";
import FeaturesSection from "../components/landing/FeaturesSection.jsx";
import Footer from "../components/landing/Footer.jsx";
import HeroSection from "../components/landing/HeroSection.jsx";
import HowItWorksSection from "../components/landing/HowItWorksSection.jsx";
import Navbar from "../components/landing/Navbar.jsx";
import TrustSection from "../components/landing/TrustSection.jsx";
import { useAuth } from "../context/authContext.js";

export default function LandingPage() {
  const { user, loading, refreshSession, logout } = useAuth();
  const checkedOnMount = useRef(loading);

  useEffect(() => {
    if (checkedOnMount.current || loading) {
      return;
    }
    checkedOnMount.current = true;
    refreshSession().catch(() => {});
  }, [loading, refreshSession]);

  return (
    <div className="min-h-screen overflow-hidden bg-sweety-background text-sweety-forest">
      <Navbar user={user} loading={loading} onLogout={logout} />
      <main className="pt-[72px]">
        <HeroSection user={user} />
        <TrustSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AboutSection user={user} />
        <BenefitsSection />
        <CTASection user={user} />
      </main>
      <Footer user={user} />
    </div>
  );
}
