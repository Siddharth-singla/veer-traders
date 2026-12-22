"use client"

import { MessageCircle } from "lucide-react"

export default function WhatsAppButton() {
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Hello, I want to enquire about a product.")
    window.open(`https://wa.me/919888021903?text=${message}`, "_blank")
  }

  return (
    <button
      onClick={handleWhatsAppClick}
      className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-2xl transition-all duration-300 hover:scale-110 z-50 animate-pulse"
      aria-label="WhatsApp"
    >
      <MessageCircle className="h-7 w-7" />
    </button>
  )
}
