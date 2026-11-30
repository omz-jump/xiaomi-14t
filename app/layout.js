import './globals.css'

export const metadata = {
  title: 'Xiaomi 14T',
  description: 'Trois objectifs Leica, un écran 1.5K à 144 Hz et 67 W de charge.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
