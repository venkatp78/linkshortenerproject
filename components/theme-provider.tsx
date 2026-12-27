'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider(
  props: React.ComponentProps<typeof NextThemesProvider>,
) {
  return (
    <NextThemesProvider
      // React 19 warns about script tags rendered on the client; the theme
      // script only needs to execute from the server-rendered HTML.
      scriptProps={{
        type: typeof window === 'undefined' ? 'text/javascript' : 'text/plain',
      }}
      {...props}
    />
  )
}
