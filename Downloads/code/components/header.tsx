"use client"

import { useState } from "react"
import { Menu, X, Moon, Sun } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import type { Language } from "@/lib/translations"
import { useTheme } from "@/contexts/theme-context"
import { usePage } from "@/contexts/page-context"
import Image from "next/image"

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { language, setLanguage, t } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const { currentPage, navigateToMainPage } = usePage()

  // Removed flag field
  const languages: { code: Language; name: string }[] = [
    { code: "en", name: "English" },
    { code: "hi", name: "हिंदी" },
    { code: "pa", name: "ਪੰਜਾਬੀ" },
  ]

  const handleNavClick = (page: string) => {
    navigateToMainPage(page)
    setIsMenuOpen(false)
  }

  return (
    <header className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b border-green-100 dark:border-gray-700 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">

          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => handleNavClick("home")}>
            <div className="w-12 h-12 bg-gray-900 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105 overflow-hidden">
              <Image
                src="/images/new-veer-traders-logo.jpeg"
                alt="Veer Traders Logo"
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white group-hover:text-green-700 transition-colors duration-300">
                {t("storeName")}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300">Electrical Appliances</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {["home", "products", "brands", "contact"].map((page) => (
              <button
                key={page}
                onClick={() => handleNavClick(page)}
                className={`font-medium transition-all duration-300 hover:scale-105 capitalize relative ${
                  currentPage === page
                    ? "text-green-700 dark:text-green-400 font-bold"
                    : "text-gray-700 dark:text-gray-300 hover:text-green-600"
                }`}
              >
                {t(page as any)}
                {currentPage === page && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-green-600 rounded-full"></div>
                )}
              </button>
            ))}
          </nav>

          {/* Theme, Language, and Mobile Menu */}
          <div className="flex items-center space-x-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 transition-colors duration-300"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* Language Switcher (NO FLAGS) */}
            <div className="hidden md:flex items-center space-x-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`px-3 py-1 rounded-lg text-sm transition-all duration-300 hover:scale-105 ${
                    language === lang.code
                      ? "bg-green-600 text-white shadow-lg"
                      : "text-gray-600 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-700"
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-green-600 hover:bg-green-50 transition-colors duration-300"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-green-100 dark:border-gray-700 animate-slide-down">
            <div className="flex flex-col space-y-4">

              {/* Mobile Language Switcher (NO FLAGS) */}
              <div className="flex justify-center space-x-2 mb-4">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`px-3 py-1 rounded-lg text-sm transition-all duration-300 ${
                      language === lang.code ? "bg-green-600 text-white" : "text-gray-600 hover:bg-green-50"
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>

              {/* Mobile Menu Items */}
              {["home", "products", "brands", "contact"].map((page) => (
                <button
                  key={page}
                  onClick={() => handleNavClick(page)}
                  className={`font-medium transition-colors duration-300 text-center capitalize ${
                    currentPage === page ? "text-green-700 font-bold" : "text-gray-700 hover:text-green-600"
                  }`}
                >
                  {t(page as any)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
