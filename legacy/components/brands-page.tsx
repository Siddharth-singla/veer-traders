"use client"

import Image from "next/image"
import { useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import { usePage } from "@/contexts/page-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
  Fan,
  Refrigerator,
  Zap,
  Lightbulb,
  Tv,
  Wind,
  Volume2,
  Thermometer,
  Settings,
  Lamp,
  Snowflake,
  ToggleLeft,
  WashingMachine,
} from "lucide-react"

export default function BrandsPage() {
  const { t } = useLanguage()
  const { navigateToMainPage, navigateToProductDetail, setFilteredBrand, setFilteredCategory } = usePage() // Use from context
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState<any | null>(null)

  const brands = [
    {
      name: "Havells",
      logo: "/images/havells-logo.png",
      description: "Premium electrical appliances and lighting solutions.",
      categories: [
        { name: "Air conditioner", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Fans", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Switches", icon: ToggleLeft, warranty: "1 Year", stock: "In Stock" },
        { name: "Appliances", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Hair Dryer", icon: Wind, warranty: "1 Year", stock: "In Stock" },
        { name: "Trimmer", icon: Settings, warranty: "1 Year", stock: "In Stock" },
        { name: "LED Lights", icon: Lightbulb, warranty: "2 Years", stock: "In Stock" },
        { name: "Geyser", icon: Thermometer, warranty: "5 Years", stock: "In Stock" },
        { name: "Pump", icon: Settings, warranty: "2 Years", stock: "In Stock" },
      ],
    },
    {
      name: "Orient",
      logo: "/images/orient-logo.png",
      description: "Quality fans and home comfort solutions.",
      categories: [
        { name: "Fans", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Press", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Geyser", icon: Thermometer, warranty: "5 Years", stock: "In Stock" },
      ],
    },
    {
      name: "Bajaj",
      logo: "/images/bajaj-logo.jpeg",
      description: "Reliable electrical and home appliances.",
      categories: [
        { name: "Fans", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Press", icon: Zap, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "Crompton",
      logo: "/images/crompton-logo.png",
      description: "Innovative electrical solutions.",
      categories: [
        { name: "Fans", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Induction Motors", icon: Settings, warranty: "2 Years", stock: "In Stock" },
        { name: "Lighting", icon: Lightbulb, warranty: "2 Years", stock: "In Stock" },
      ],
    },
    {
      name: "Philips",
      logo: "/images/philips-logo.webp",
      description: "Global leader in lighting and appliances.",
      categories: [
        { name: "Air Fryer", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Induction", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Trimmer", icon: Settings, warranty: "1 Year", stock: "In Stock" },
        { name: "Straightener", icon: Wind, warranty: "1 Year", stock: "In Stock" },
        { name: "Hair Dryer", icon: Wind, warranty: "1 Year", stock: "In Stock" },
        { name: "Press", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Music System", icon: Volume2, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "LG",
      logo: "/images/lg-logo.webp",
      description: "Life's Good with premium appliances.",
      categories: [
        { name: "AC", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Music System", icon: Volume2, warranty: "1 Year", stock: "In Stock" },
        { name: "Microwave", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Washing Machines", icon: WashingMachine, warranty: "2 Years", stock: "In Stock" },
        { name: "Refrigerator", icon: Refrigerator, warranty: "10 Years", stock: "In Stock" },
        { name: "Mini bar fridge", icon: Refrigerator, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "Voltas",
      logo: "/images/voltas-logo.jpeg",
      description: "Leading air conditioning brand.",
      categories: [
        { name: "ACs", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Air Coolers", icon: Wind, warranty: "1 Year", stock: "In Stock" },
        { name: "Water Dispensers", icon: Thermometer, warranty: "1 Year", stock: "In Stock" },
        { name: "Washing Machine", icon: WashingMachine, warranty: "2 Years", stock: "In Stock" },
      ],
    },
    {
      name: "Daikin",
      logo: "/images/daikin-logo.jpeg",
      description: "Leading air conditioning brand.",
      categories: [
        { name: "ACs", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Deep Freezer", icon: Refrigerator, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "IFB",
      logo: "/images/ifb-logo.png",
      description: "Leading air conditioning brand.",
      categories: [
        { name: "ACs", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Washing Machine", icon: WashingMachine, warranty: "2 Years", stock: "In Stock" },
        { name: "Microwave", icon: Zap, warranty: "1 Year", stock: "In Stock" },
        { name: "Chimney", icon: Lamp, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "BPL",
      logo: "/images/bpl-logo.webp",
      description: "Leading air conditioning brand.",
      categories: [
        { name: "ACs", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Fans", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Washing Machine", icon: WashingMachine, warranty: "2 Years", stock: "In Stock" },
      ],
    },
    {
      name: "Lloyd",
      logo: "/images/lloyd-logo.jpeg",
      description: "Leading air conditioning brand.",
      categories: [
        { name: "ACs", icon: Snowflake, warranty: "5 Years", stock: "In Stock" },
        { name: "Washing Machine", icon: WashingMachine, warranty: "2 Years", stock: "In Stock" },
        { name: "Refrigerator", icon: Refrigerator, warranty: "10 Years", stock: "In Stock" },
        { name: "Mini bar fridge", icon: Refrigerator, warranty: "1 Year", stock: "In Stock" },
        { name: "LED", icon: Tv, warranty: "1 Year", stock: "In Stock" },
      ],
    },
    {
      name: "Vguard",
      logo: "/images/vguard-logo.jpeg",
      description: "Reliable electrical and motor solutions.",
      categories: [
        { name: "Geyser", icon: Thermometer, warranty: "5 Years", stock: "In Stock" },
        { name: "Sewerage Pump", icon: Settings, warranty: "2 Years", stock: "In Stock" },
        { name: "Ceiling Fan", icon: Fan, warranty: "2 Years", stock: "In Stock" },
        { name: "Submersible Motor", icon: Settings, warranty: "2 Years", stock: "In Stock" },
      ],
    },
  ]

  const handleBrandClick = (brand: any) => {
    setSelectedBrand(brand)
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen py-20 bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 dark:text-white mb-6">{t("trustedBrands")}</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">{t("brandsSubtitle")}</p>
          <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {brands.map((brand, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center"
              onClick={() => handleBrandClick(brand)}
            >
              <div className="mb-4 flex items-center justify-center h-20 w-full">
                <Image
                  src={brand.logo || "/placeholder.svg"}
                  alt={brand.name}
                  width={100} // Adjusted width for better display in grid
                  height={60} // Adjusted height for better display in grid
                  className="object-contain rounded-lg"
                />
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">{brand.name}</h3>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-20 bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">Why Our Brands?</h2>
            <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🏆</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Genuine Products</h3>
              <p className="text-gray-600 dark:text-gray-300">100% authentic products with manufacturer warranty</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Quality Assured</h3>
              <p className="text-gray-600 dark:text-gray-300">ISI certified and tested products for safety</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔧</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Service Support</h3>
              <p className="text-gray-600 dark:text-gray-300">Professional installation and after-sales service</p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Detail Modal */}
      {selectedBrand && (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[600px] p-6 dark:bg-gray-800 dark:text-white rounded-xl">
            <DialogHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Image
                  src={selectedBrand.logo || "/placeholder.svg"}
                  alt={selectedBrand.name}
                  width={120}
                  height={80}
                  className="object-contain rounded-lg"
                />
              </div>
              <DialogTitle className="text-3xl font-bold text-gray-800 dark:text-white">
                {selectedBrand.name}
              </DialogTitle>
              <DialogDescription className="text-gray-600 dark:text-gray-300 text-lg mt-2">
                {selectedBrand.description}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-6 space-y-6 max-h-[60vh] overflow-y-auto pr-2">
              {selectedBrand.categories.map((category: any, idx: number) => {
                const IconComponent = category.icon
                return (
                  <div
                    key={idx}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 shadow-sm border border-gray-100 dark:border-gray-600 flex flex-col sm:flex-row items-center sm:justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {IconComponent && (
                        <IconComponent className="h-8 w-8 text-green-600 dark:text-green-400 flex-shrink-0" />
                      )}
                      <div>
                        <h4 className="font-semibold text-gray-800 dark:text-white text-lg">{category.name}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {t("warranty")}: {category.warranty} | {t("availability")}:{" "}
                          <span className="font-medium text-green-600 dark:text-green-400">{category.stock}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 italic mt-4">
                {t("manyModelsAvailable")}
              </p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
