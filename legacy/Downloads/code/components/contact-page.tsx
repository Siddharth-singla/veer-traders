"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, MessageCircle } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function ContactPage() {
  const { t } = useLanguage()

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    message: "",
  })

  const [submitting, setSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to send")

      setShowSuccess(true)
      setFormData({ name: "", phone: "", email: "", city: "", message: "" })
    } catch (err) {
      alert("Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // auto-hide success popup after 3s
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [showSuccess])

  return (
    <div className="min-h-screen py-20 bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 relative">

      {/* ✅ Success Overlay Popup */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[9999] animate-fade-in">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl text-center max-w-sm w-[90%] animate-scale-in">
            <CheckCircle className="w-14 h-14 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
              Message Sent Successfully!
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              Thank you for contacting us. We will respond shortly.
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 dark:text-white mb-6">
            {t("getInTouch")}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            We're here to help with all your electrical needs
          </p>
          <div className="w-24 h-1 mx-auto rounded-full bg-green-600"></div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">

          {/* ✅ Contact Form */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
              {t("contactForm")}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              {["name", "phone", "email", "city"].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {field === "city" ? "City" : t(field as any)}
                  </label>
                  <input
                    type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                    name={field}
                    value={(formData as any)[field]}
                    onChange={handleInputChange}
                    required={["name", "phone", "city"].includes(field)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("message")}
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-70"
              >
                <Send className="h-5 w-5 mr-2" />
                {submitting ? "Sending..." : t("submit")}
              </Button>
            </form>
          </div>

          {/* ✅ Right Side: Map + Info + Hours */}
          <div className="space-y-8">

            {/* Store Location */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border dark:border-gray-700">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                <MapPin className="h-6 w-6 text-green-600 mr-3" />
                {t("storeLocation")}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">{t("storeAddress")}</p>

              <div className="rounded-lg overflow-hidden shadow-lg">
                <iframe
                  src="https://www.google.com/maps?q=Main%20Bazar%20Morinda%20Punjab&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Veer Traders Morinda Location"
                ></iframe>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border dark:border-gray-700">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">Phone</p>
                    <p className="text-gray-600 dark:text-gray-300">{t("storePhone")}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">Email</p>
                    <p className="text-gray-600 dark:text-gray-300">{t("storeEmail")}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Working Hours */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border dark:border-gray-700">
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center">
                <Clock className="h-6 w-6 text-green-600 mr-3" />
                {t("workingHours")}
              </h3>
              <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-300">{t("mondayToSaturday")}</p>
                <p className="text-gray-600 dark:text-gray-300">{t("sunday")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Floating WhatsApp Button */}
      <a
        href={`https://wa.me/919888021903?text=${encodeURIComponent(
          "Hi Veer Traders, I want to know more about your products & pricing."
        )}`}
        target="_blank"
        className="fixed bottom-6 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-all flex items-center gap-2 z-50"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  )
}
