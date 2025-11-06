"use client"

import { Button } from "@/components/ui/button"
import { Star, Phone } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import Image from "next/image"
import { categoryDetails, type CategoryDetail } from "@/lib/category-details"
import { useState } from "react" // Import useState

interface ProductDetailPageProps {
  productCategory: string
}

export default function ProductDetailPage({ productCategory }: ProductDetailPageProps) {
  const { t } = useLanguage()
  const [mainImage, setMainImage] = useState<string | null>(null) // State for the main displayed image

  const categoryData: CategoryDetail | undefined = categoryDetails[productCategory]

  // Set initial main image when component mounts or categoryData changes
  useState(() => {
    if (categoryData && categoryData.images.length > 0) {
      setMainImage(categoryData.images[0])
    }
  }, [categoryData])

  if (!categoryData) {
    return (
      <div className="min-h-screen py-20 bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300 flex items-center justify-center">
        <div className="text-center text-gray-600 dark:text-gray-300 text-xl">{t("categoryNotFound")}</div>
      </div>
    )
  }

  const handleContactForPrice = () => {
    const message = encodeURIComponent(
      `Hello, I'm interested in ${categoryData.name}. Can you provide more details and the best price?`,
    )
    window.open(`https://wa.me/919888021903?text=${message}`, "_blank")
  }

  return (
    <div className="min-h-screen py-20 bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="grid lg:grid-cols-2 gap-8 p-8">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden flex items-center justify-center">
                {mainImage && (
                  <Image
                    src={mainImage || "/placeholder.svg"}
                    alt={categoryData.name}
                    width={400}
                    height={400}
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
              {categoryData.images.length > 1 && (
                <div className="grid grid-cols-3 gap-2">
                  {categoryData.images.map((image: string, index: number) => (
                    <div
                      key={index}
                      className={`aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity ${
                        mainImage === image ? "border-2 border-green-600 dark:border-green-400" : ""
                      }`}
                      onClick={() => setMainImage(image)}
                    >
                      <Image
                        src={image || "/placeholder.svg"}
                        alt={`${categoryData.name} ${index + 1}`}
                        width={100}
                        height={100}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-2">
                  {categoryData.name}
                </h1>
                <div className="flex items-center space-x-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                  <span className="text-gray-600 dark:text-gray-300">(4.5/5 Rating)</span>
                </div>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 border border-green-100 dark:border-green-800">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">{t("priceRange")}</h3>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{categoryData.priceRange}</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">{t("availableBrands")}</h3>
                <div className="flex flex-wrap gap-2">
                  {categoryData.brands.map((brand: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">{t("keyFeatures")}</h3>
                <ul className="space-y-2">
                  {categoryData.features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  {/* Placeholder for icon - consider adding specific icons if needed */}
                  <div className="w-5 h-5 text-green-600 flex-shrink-0"></div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">{t("warranty")}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{categoryData.warranty}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {/* Placeholder for icon - consider adding specific icons if needed */}
                  <div className="w-5 h-5 text-green-600 flex-shrink-0"></div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">{t("availability")}</p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      {categoryData.inStock ? t("inStock") : t("onOrder")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={handleContactForPrice}
                >
                  <Phone className="h-5 w-5 mr-2" />
                  {t("callForBestPrice")}: {t("storePhone")}
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-2 border-green-600 text-green-700 hover:bg-green-600 hover:text-white font-semibold py-3 rounded-xl transition-all duration-300 bg-transparent"
                  onClick={() => window.open("https://maps.google.com/?q=Main+Bazar,+Morinda,+Punjab", "_blank")}
                >
                  {t("visitOurStore")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
