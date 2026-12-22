"use client"

import Image from "next/image" // Add this import
import { Button } from "@/components/ui/button"
import { Zap, Shield, Award, Phone, MapPin, Clock, Fan, Refrigerator, Lightbulb, Tv, Wind, Volume2 } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { usePage } from "@/contexts/page-context"

export default function HomePage() {
  const { t } = useLanguage()
  const { navigateToMainPage } = usePage()

  const features = [
    {
      icon: Shield,
      title: t("qualityProducts"),
      description: t("qualityDesc"),
    },
    {
      icon: Award,
      title: t("expertService"),
      description: t("expertDesc"),
    },
    {
      icon: Zap,
      title: t("bestPrices"),
      description: t("bestPricesDesc"),
    },
  ]

  const quickProducts = [
    { icon: Fan, name: t("fans"), color: "from-blue-400 to-blue-600" },
    { icon: Refrigerator, name: t("fridges"), color: "from-cyan-400 to-cyan-600" },
    { icon: Lightbulb, name: t("bulbs"), color: "from-yellow-400 to-yellow-600" },
    { icon: Tv, name: t("tvs"), color: "from-purple-400 to-purple-600" },
    { icon: Wind, name: t("hairDryers"), color: "from-pink-400 to-pink-600" },
    { icon: Volume2, name: t("speakers"), color: "from-green-400 to-green-600" },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-amber-50 via-green-50 to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            {/* Hero Logo */}
            <div className="flex justify-center mb-8">
              <div className="w-24 h-24 bg-gray-900 rounded-full flex items-center justify-center shadow-2xl animate-pulse overflow-hidden">
                <Image
                  src="/images/new-veer-traders-logo.jpeg"
                  alt="Veer Traders Logo"
                  width={96}
                  height={96}
                  className="object-cover rounded-full"
                />
              </div>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-800 dark:text-white mb-6 leading-tight">
              {t("heroTagline")}
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 font-medium">
              {t("heroSubtitle")}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                onClick={() => navigateToMainPage("products")}
              >
                {t("shopNow")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white font-semibold px-8 py-4 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-transparent"
                onClick={() => navigateToMainPage("contact")}
              >
                {t("contactUs")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Products Grid */}
      <section className="py-20 bg-white dark:bg-gray-800 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">{t("ourProducts")}</h2>
            <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {quickProducts.map((product, index) => {
              const IconComponent = product.icon
              return (
                <div
                  key={index}
                  className="group bg-white dark:bg-gray-700 rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer border border-gray-100 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-500"
                >
                  <div
                    className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${product.color} flex items-center justify-center group-hover:animate-bounce`}
                  >
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors duration-300">
                    {product.name}
                  </h3>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="py-20 bg-gradient-to-r from-green-50 to-amber-50 dark:from-gray-800 dark:to-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-8">{t("welcomeTitle")}</h2>
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-12">
              {t("welcomeText")}
            </p>

            {/* Store Info Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 dark:border-gray-600">
                <MapPin className="h-8 w-8 text-green-600 mx-auto mb-4" />
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Location</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{t("storeAddress")}</p>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 dark:border-gray-600">
                <Phone className="h-8 w-8 text-green-600 mx-auto mb-4" />
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Call Us</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{t("storePhone")}</p>
              </div>

              <div className="bg-white dark:bg-gray-700 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 dark:border-gray-600">
                <Clock className="h-8 w-8 text-green-600 mx-auto mb-4" />
                <h3 className="font-bold text-gray-800 dark:text-white mb-2">Hours</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">{t("mondayToSaturday")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white dark:bg-gray-800 transition-colors duration-300">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">{t("whyChooseUs")}</h2>
            <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {features.map((feature, index) => {
              const IconComponent = feature.icon
              return (
                <div
                  key={index}
                  className="text-center p-8 bg-gradient-to-br from-green-50 to-amber-50 dark:from-gray-700 dark:to-gray-600 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 dark:border-gray-600"
                >
                  <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
