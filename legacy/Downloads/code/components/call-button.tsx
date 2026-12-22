"use client"

import { Phone } from "lucide-react"

export default function CallButton() {
  const handleCallClick = () => {
    window.open("tel:9888021903", "_self")
  }

  return (
    <button
      onClick={handleCallClick}
      className="fixed bottom-6 left-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 z-50 animate-pulse"
      aria-label="Call Now"
    >
      <Phone className="h-7 w-7" />
    </button>
  )
}
