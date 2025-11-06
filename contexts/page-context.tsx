"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface PageContextType {
  currentPage: string
  selectedProductCategory: string | null
  filteredBrand: string | null
  filteredCategory: string | null
  navigateToMainPage: (page: string) => void // New: for navigating to home, products, brands, contact
  navigateToProductDetail: (category: string) => void // New: for navigating to a specific product detail
  setFilteredBrand: (brand: string | null) => void
  setFilteredCategory: (category: string | null) => void
}

const PageContext = createContext<PageContextType | undefined>(undefined)

export function PageProvider({ children }: { children: ReactNode }) {
  const [currentPage, setCurrentPage] = useState("home")
  const [selectedProductCategory, setSelectedProductCategory] = useState<string | null>(null)
  const [filteredBrand, setFilteredBrand] = useState<string | null>(null)
  const [filteredCategory, setFilteredCategory] = useState<string | null>(null)

  // Function to navigate to a main page (resets product detail and filters)
  const navigateToMainPage = (page: string) => {
    setCurrentPage(page)
    setSelectedProductCategory(null) // Reset product detail when going to main pages
    setFilteredBrand(null) // Reset brand filter
    setFilteredCategory(null) // Reset category filter
  }

  // Function to navigate to a product detail page (sets category and page)
  const navigateToProductDetail = (category: string) => {
    setSelectedProductCategory(category)
    setCurrentPage("productDetail")
    setFilteredBrand(null) // Reset brand filter when viewing product detail
    setFilteredCategory(null) // Reset category filter when viewing product detail
  }

  return (
    <PageContext.Provider
      value={{
        currentPage,
        selectedProductCategory,
        filteredBrand,
        filteredCategory,
        navigateToMainPage,
        navigateToProductDetail,
        setFilteredBrand,
        setFilteredCategory,
      }}
    >
      {children}
    </PageContext.Provider>
  )
}

export function usePage() {
  const context = useContext(PageContext)
  if (context === undefined) {
    throw new Error("usePage must be used within a PageProvider")
  }
  return context
}
