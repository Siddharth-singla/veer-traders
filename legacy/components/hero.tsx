"use client"

import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import { usePage } from "@/contexts/page-context"
import Image from "next/image" // Import Image component

export default function Hero() {
  const { t } = useLanguage()
  const { navigateToMainPage } = usePage() // Use navigateToMainPage from context

  const handleWhatsApp = () => {
    const message = encodeURIComponent("Hello, I want to enquire about a product.")
    window.open(`https://wa.me/919888021903?text=${message}`, "_blank")
  }

  return (
    <section id="home" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* New Logo in Hero Section */}
          <div className="mb-8 w-24 h-24 mx-auto bg-gray-900 rounded-full flex items-center justify-center shadow-xl overflow-hidden">
            <Image
              src="/images/new-veer-traders-logo.jpeg"
              alt="Veer Traders Logo"
              width={96}
              height={96}
              className="object-cover w-full h-full"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">{t("heroTagline")}</h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-12 font-medium">{t("heroSubtitle")}</p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
            <Button
              size="lg"
              className="text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              style={{ backgroundColor: "#228B22" }}
              onClick={() => navigateToMainPage("products")} // Navigate to products page
            >
              {t("shopNow")}
            </Button>
            <Button
              size="lg"
              onClick={() => navigateToMainPage("contact")} // Navigate to contact page
              className="bg-green-500 hover:bg-green-600 text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              {t("contactUs")}
            </Button>
          </div>

          {/* Decorative elements */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="text-4xl mb-4">🏪</div>
              <h3 className="font-bold text-lg mb-2" style={{ color: "#228B22" }}>
                15+ Years
              </h3>
              <p className="text-gray-600">Trusted Local Business</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="font-bold text-lg mb-2" style={{ color: "#228B22" }}>
                100% Genuine
              </h3>
              <p className="text-gray-600">Authentic Products Only</p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="font-bold text-lg mb-2" style={{ color: "#228B22" }}>
                Free Delivery
              </h3>
              <p className="text-gray-600">Within Morinda Area</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
