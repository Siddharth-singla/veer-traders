import type { Metadata } from 'next'
import Script from 'next/script'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'

export const metadata: Metadata = {
  title: 'Veer Traders | Electronics Store in Main Bazar, Morinda',
  description:
    'Veer Traders, Main Bazar Morinda — 25 saal purani electronics dukaan. TV, fridge, AC, washing machine, geyser, air fryer, fans, lights and motors. EMI, exchange and installation available. WhatsApp 98880-21903.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-78XWMJGR5D"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-78XWMJGR5D');`}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  )
}
