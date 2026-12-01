import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'
import Providers from '@/components/Providers'
import Shell from '@/components/Shell'

export const metadata: Metadata = {
  title: 'FreshCart',
  description: 'FreshCart - your online grocery and electronics store',
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* the font is needed on every page, and this is the root layout, so the lint warning does not apply */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  )
}
