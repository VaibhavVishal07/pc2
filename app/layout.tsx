import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PixelCompare - Design QA Tool',
  description: 'Compare designs with implementation screenshots pixel-by-pixel',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
