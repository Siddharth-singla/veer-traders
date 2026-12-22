"use client"

import { MapPin } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function Location() {
  const { t } = useLanguage()

  return (
    <section id="contact" className="py-20" style={{ backgroundColor: "#f5f5dc" }}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">{t("findUs")}</h2>
          <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: "#228B22" }}></div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <div className="bg-white rounded-2xl p-8 shadow-xl">
            <div className="flex items-center mb-6">
              <MapPin className="h-8 w-8 mr-4" style={{ color: "#228B22" }} />
              <h3 className="text-2xl font-bold text-gray-900">Visit Our Store</h3>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Address:</h4>
                <p className="text-gray-700 text-lg">{t("address")}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Phone:</h4>
                <p className="text-gray-700 text-lg">📞 98880-21903</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Email:</h4>
                <p className="text-gray-700 text-lg">✉️ mukul_mrd@yahoo.com</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden shadow-xl">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3430.123456789!2d76.123456!3d30.123456!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sMain%20Bazar%2C%20Morinda%2C%20Punjab!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Veer Traders Location"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  )
}
