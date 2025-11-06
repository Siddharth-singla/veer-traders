"use client"

import { Instagram, MapPin, Phone, Mail } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import Image from "next/image" // Import Image component

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-gray-800 dark:bg-gray-900 text-white py-16 border-t border-gray-700 dark:border-gray-600 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center overflow-hidden">
                <Image
                  src="/images/new-veer-traders-logo.jpeg"
                  alt="Veer Traders Logo"
                  width={48}
                  height={48}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">{t("storeName")}</h3>
                <p className="text-gray-300 dark:text-gray-400">Electrical Appliances</p>
              </div>
            </div>
            <p className="text-gray-300 dark:text-gray-400 mb-6 leading-relaxed">
              Your trusted partner for quality electrical appliances in Morinda. Serving the community for over 25 years
              with genuine products and exceptional service.
            </p>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-green-400" />
                <span className="text-gray-300 dark:text-gray-400 text-sm">{t("storeAddress")}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-green-400" />
                <span className="text-gray-300 dark:text-gray-400 text-sm">{t("storePhone")}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-green-400" />
                <span className="text-gray-300 dark:text-gray-400 text-sm">{t("storeEmail")}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">{t("quickLinks")}</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-gray-300 dark:text-gray-400 hover:text-green-400 transition-colors duration-300"
                  onClick={() => console.log("Navigate to home")} // Placeholder for navigation
                >
                  {t("home")}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-300 dark:text-gray-400 hover:text-green-400 transition-colors duration-300"
                  onClick={() => console.log("Navigate to products")} // Placeholder for navigation
                >
                  {t("products")}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-300 dark:text-gray-400 hover:text-green-400 transition-colors duration-300"
                  onClick={() => console.log("Navigate to brands")} // Placeholder for navigation
                >
                  {t("brands")}
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-300 dark:text-gray-400 hover:text-green-400 transition-colors duration-300"
                  onClick={() => console.log("Navigate to contact")} // Placeholder for navigation
                >
                  {t("contact")}
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">{t("followUs")}</h4>
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/veertraders.morinda?igsh=MTc4YXBlcGZ0M3hrZw%3D%3D&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white hover:bg-green-700 transition-all duration-300 hover:scale-110"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center dark:border-gray-600">
          <p className="text-gray-300 dark:text-gray-400">
            © 2024 {t("storeName")}. {t("allRightsReserved")}.
          </p>
        </div>
      </div>
    </footer>
  )
}
