"use client"

import { useLanguage } from "@/contexts/language-context"

export default function About() {
  const { t } = useLanguage()

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{t("aboutUs")}</h2>
          <div className="w-24 h-1 mx-auto rounded-full mb-12" style={{ backgroundColor: "#228B22" }}></div>

          <div className="bg-white rounded-2xl p-8 md:p-12 shadow-xl border border-gray-100">
            <p className="text-lg md:text-xl text-gray-700 leading-relaxed">{t("aboutText")}</p>

            <div className="grid md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="text-4xl mb-4">🏆</div>
                <h3 className="font-bold text-xl mb-2" style={{ color: "#228B22" }}>
                  Quality
                </h3>
                <p className="text-gray-600">Premium products from trusted brands</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">🤝</div>
                <h3 className="font-bold text-xl mb-2" style={{ color: "#228B22" }}>
                  Service
                </h3>
                <p className="text-gray-600">Expert advice and after-sales support</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">💰</div>
                <h3 className="font-bold text-xl mb-2" style={{ color: "#228B22" }}>
                  Value
                </h3>
                <p className="text-gray-600">Best prices in Morinda</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
