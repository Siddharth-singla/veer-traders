"use client"

import {
  Refrigerator,
  Fan,
  Zap,
  Lightbulb,
  Tv,
  Wind,
  Volume2,
  Thermometer,
  Settings,
  Lamp,
  Snowflake,
  WashingMachine,
  Cable,
  Plug,
} from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function Products() {
  const { t } = useLanguage()

  const products = [
    { name: t("fridges"), icon: Refrigerator },
    { name: t("fans"), icon: Fan },
    { name: t("press"), icon: Zap },
    { name: t("bulbs"), icon: Lightbulb },
    { name: t("tv"), icon: Tv },
    { name: t("hairDryers"), icon: Wind },
    { name: t("speakers"), icon: Volume2 },
    { name: t("geysers"), icon: Thermometer },
    { name: t("motors"), icon: Settings },
    { name: t("fancyLights"), icon: Lamp },
    { name: t("acs"), icon: Snowflake },
    { name: t("washingMachines"), icon: WashingMachine },
    { name: t("switchBoards"), icon: Cable },
    { name: t("wiresPlugs"), icon: Plug },
  ]

  return (
    <section id="products" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{t("ourProducts")}</h2>
          <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: "#228B22" }}></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {products.map((product, index) => {
            const IconComponent = product.icon
            return (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer border border-gray-100"
                style={{ backgroundColor: "#f5f5dc" }}
              >
                <div className="mb-4">
                  <IconComponent
                    className="h-12 w-12 mx-auto transition-transform duration-300 hover:scale-110"
                    style={{ color: "#228B22" }}
                  />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">{product.name}</h3>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
