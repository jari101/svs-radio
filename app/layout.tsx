import type { Metadata } from 'next'
import { Cormorant_Garamond, DM_Mono, Syne } from 'next/font/google'
import './globals.css'
import SVSRadio from '@/components/SVSRadio'

const displayFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-display',
})

const bodyFont = DM_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-body',
})

const accentFont = Syne({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-accent',
})

export const metadata: Metadata = {
  title: 'SVS Radio',
  description: 'Ambient Web Audio synthesizer — generative rain, pad & piano',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable} ${accentFont.variable} font-body`}>
        {children}
        <SVSRadio />
      </body>
    </html>
  )
}
