import type { Metadata } from 'next'
import { Inter, Saira_Condensed } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const saira = Saira_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-saira',
})

export const metadata: Metadata = {
  title: 'Academia — Painel',
  description: 'Sistema de gestão de academias',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${saira.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
