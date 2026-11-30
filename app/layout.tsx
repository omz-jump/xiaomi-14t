import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Xiaomi 14T',
  description: 'Trois objectifs Leica, un écran 1.5K à 144 Hz et 67 W de charge.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
