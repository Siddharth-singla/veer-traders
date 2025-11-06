"use client"

import { Phone, MapPin } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function TopBar() {
  const { t } = useLanguage()

  return (
    <div className="bg-[#4CAF50] text-white py-2 px-4">
      <div className="container mx-auto flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-8 text-sm font-medium">
        <div className="flex items-center space-x-2">
          <Phone className="h-4 w-4" />
          <span>{t("callUs")}: 98880-21903</span>
        </div>
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4" />
          <span>{t("visitUs")}: Main Bazar, Morinda</span>
        </div>
      </div>
    </div>
  )
}
