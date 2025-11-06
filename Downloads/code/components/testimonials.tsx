"use client"

import { Star } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export default function Testimonials() {
  const { t } = useLanguage()

  const testimonials = [
    {
      text: t("testimonial1"),
      author: t("customer1"),
      rating: 5,
    },
    {
      text: t("testimonial2"),
      author: t("customer2"),
      rating: 5,
    },
    {
      text: t("testimonial3"),
      author: t("customer3"),
      rating: 5,
    },
  ]

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{t("testimonials")}</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-6">
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 mb-4 italic">"{testimonial.text}"</p>
              <p className="font-semibold text-gray-900">- {testimonial.author}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
