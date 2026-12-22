"use client"

import { Phone, MessageCircle, MapPin } from "lucide-react"

export default function MobileButtons() {
  const handleCallClick = () => {
    window.open("tel:9888021903", "_self")
  }

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Hello, I want to enquire about a product.")
    window.open(`https://wa.me/919888021903?text=${message}`, "_blank")
  }

  const handleLocationClick = () => {
    window.open("https://maps.google.com/?q=Main+Bazar,+Morinda,+Punjab", "_blank")
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-50">
      <div className="flex justify-around py-3">
        <button
          onClick={handleCallClick}
          className="flex flex-col items-center space-y-1 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-300"
        >
          <Phone className="h-6 w-6" />
          <span className="text-xs font-medium">Call Now</span>
        </button>

        <button
          onClick={handleWhatsAppClick}
          className="flex flex-col items-center space-y-1 px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg transition-all duration-300"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="text-xs font-medium">WhatsApp</span>
        </button>

        <button
          onClick={handleLocationClick}
          className="flex flex-col items-center space-y-1 px-4 py-2 text-[#4CAF50] hover:bg-green-50 rounded-lg transition-all duration-300"
        >
          <MapPin className="h-6 w-6" />
          <span className="text-xs font-medium">Location</span>
        </button>
      </div>
    </div>
  )
}
