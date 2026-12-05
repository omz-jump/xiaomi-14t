import './globals.css'

export const metadata = {
  title: 'Xiaomi 14T',
  description: 'Trois objectifs Leica, un \u00e9cran 1.5K \u00e0 144 Hz et 67 W de charge.',
  metadataBase: new URL('https://omz-jump.github.io/xiaomi-14t/'),
  applicationName: 'Xiaomi 14T',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://omz-jump.github.io/xiaomi-14t/',
    siteName: 'Xiaomi 14T',
    title: 'Xiaomi 14T',
    description: 'Trois objectifs Leica, un \u00e9cran 1.5K \u00e0 144 Hz et 67 W de charge.',
    images: [{ url: 'img/hero.jpg', width: 1600, height: 900, alt: 'Xiaomi 14T, dos titane et bloc Leica' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Xiaomi 14T',
    description: 'Trois objectifs Leica, un \u00e9cran 1.5K \u00e0 144 Hz et 67 W de charge.',
    images: ['img/hero.jpg'],
  },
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
