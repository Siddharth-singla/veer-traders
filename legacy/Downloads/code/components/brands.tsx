"use client"

import Image from "next/image"
import { useLanguage } from "@/contexts/language-context"

export default function Brands() {
  const { t } = useLanguage()

  const brands = [
    { name: "HAVELLS", logo: "/placeholder.svg?height=80&width=120&text=HAVELLS" },
    { name: "RR KABEL", logo: "/placeholder.svg?height=80&width=120&text=RR+KABEL" },
    { name: "Finolex", logo: "/placeholder.svg?height=80&width=120&text=Finolex" },
    { name: "Daikin", logo: "/placeholder.svg?height=80&width=120&text=Daikin" },
    { name: "LLOYDS", logo: "/placeholder.svg?height=80&width=120&text=LLOYDS" },
  ]

  return (
    <section id="brands" className="py-20" style={{ backgroundColor: "#f5f5dc" }}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t("brandsWeDeaIn")}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">{t("trustedBrands")}</p>
          <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: "#228B22" }}></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center">
          {brands.map((brand, index) => (
            <div key={index} className="flex justify-center">
              <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 cursor-pointer">
                <Image
                  src={brand.logo || "/placeholder.svg"}
                  alt={brand.name}
                  width={120}
                  height={80}
                  className="mx-auto grayscale hover:grayscale-0 transition-all duration-300"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
