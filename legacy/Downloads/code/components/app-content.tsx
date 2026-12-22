"use client"

import { useEffect } from "react"
import { LanguageProvider } from "@/contexts/language-context"
import { ThemeProvider } from "@/contexts/theme-context"
import { PageProvider, usePage } from "@/contexts/page-context"
import Header from "@/components/header"
import HomePage from "@/components/home-page"
import ContactPage from "@/components/contact-page"
import ProductsPage from "@/components/products-page"
import BrandsPage from "@/components/brands-page"
import ProductDetailPage from "@/components/product-detail-page"
import Footer from "@/components/footer"

function AppContentInner() {
  const { currentPage, selectedProductCategory, navigateToProductDetail } = usePage()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentPage, selectedProductCategory])

  const renderPage = () => {
    let PageComponent: React.ComponentType<any>
    let pageProps: Record<string, any> = {}

    if (currentPage === "productDetail" && selectedProductCategory) {
      PageComponent = ProductDetailPage
      pageProps = { productCategory: selectedProductCategory }
    } else {
      switch (currentPage) {
        case "home":
          PageComponent = HomePage
          break
        case "products":
          PageComponent = ProductsPage
          pageProps = { onCategorySelect: navigateToProductDetail }
          break
        case "brands":
          PageComponent = BrandsPage
          break
        case "contact":
          PageComponent = ContactPage
          break
        default:
          PageComponent = HomePage
      }
    }

    return (
      <div key={currentPage + (selectedProductCategory || "")} className="animate-fade-in-page">
        <PageComponent {...pageProps} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-green-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <Header />
      <main className="transition-all duration-500 ease-in-out">{renderPage()}</main>
      <Footer />
    </div>
  )
}

export default function AppContent() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PageProvider>
          <AppContentInner />
        </PageProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
