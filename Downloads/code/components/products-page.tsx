"use client"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/contexts/language-context"
import { usePage } from "@/contexts/page-context"
import {
  Fan,
  Refrigerator,
  Snowflake,
  Thermometer,
  Zap,
  Lightbulb,
  Tv,
  Wind,
  Volume2,
  Settings,
  Lamp,
  WashingMachine,
} from "lucide-react"

interface ProductsPageProps {
  onCategorySelect: (category: string | null) => void // This prop will now receive navigateToProductDetail
}

export default function ProductsPage({ onCategorySelect }: ProductsPageProps) {
  const { t } = useLanguage()
  const { filteredCategory, navigateToMainPage } = usePage() // Use navigateToMainPage for clear filter

  const mainCategories = [
    { name: t("fans"), icon: Fan, category: "Fans" },
    { name: t("fridges"), icon: Refrigerator, category: "Refrigerator" },
    { name: t("press"), icon: Zap, category: "Press" },
    { name: t("bulbs"), icon: Lightbulb, category: "LED Lights" },
    { name: t("tvs"), icon: Tv, category: "LED" },
    { name: t("hairDryers"), icon: Wind, category: "Hair Dryer" },
    { name: t("speakers"), icon: Volume2, category: "Music System" },
    { name: t("geysers"), icon: Thermometer, category: "Geyser" },
    { name: t("motors"), icon: Settings, category: "Induction Motors" },
    { name: "Fancy Lights", icon: Lamp, category: "Lighting" }, // Changed from t("fancyLights") to string literal
    { name: t("acs"), icon: Snowflake, category: "ACs" },
    { name: t("washingMachines"), icon: WashingMachine, category: "Washing Machine" },
  ]

  const pageTitle = t("ourProducts")

  const pageSubtitle = t("completeRangeOfAppliances")

  return (
    <div className="min-h-screen py-20 bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 dark:text-white mb-6">{pageTitle}</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">{pageSubtitle}</p>
          <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
        </div>

        {/* Main Product Categories Highlight */}
        <section className="mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white text-center mb-8">
            {t("shopByCategories")}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
            {mainCategories.map((cat, index) => {
              const IconComponent = cat.icon
              return (
                <div
                  key={index}
                  className={`bg-white dark:bg-gray-800 rounded-2xl p-4 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer border-2 ${
                    filteredCategory === cat.category
                      ? "border-green-600 dark:border-green-400"
                      : "border-gray-100 dark:border-gray-700"
                  }`}
                  onClick={() => onCategorySelect(cat.category)} // This will now call navigateToProductDetail
                >
                  <div className="mb-3">
                    <IconComponent className="h-10 w-10 mx-auto text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="font-semibold text-gray-800 dark:text-white text-base">{cat.name}</h3>
                </div>
              )
            })}
            {filteredCategory && (
              <div
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer border-2 border-gray-100 dark:border-gray-700 flex items-center justify-center"
                onClick={() => navigateToMainPage("products")} // Navigate back to main products page
              >
                <Button
                  variant="outline"
                  className="text-green-600 dark:text-green-400 border-green-600 dark:border-green-400 bg-transparent"
                >
                  {t("clearFilter")}
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
