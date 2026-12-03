import './globals.css'

export const metadata = {
  title: 'Xiaomi 14T',
  description: 'Trois objectifs Leica, un écran 1.5K à 144 Hz et 67 W de charge.',
}

export const viewport = { themeColor: '#000000', colorScheme: 'dark' }

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link
          rel="preload"
          as="image"
          href="/xiaomi-14t/img/hero.webp"
          imageSrcSet="/xiaomi-14t/img/hero-800.webp 800w, /xiaomi-14t/img/hero.webp 1600w"
          imageSizes="100vw"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
