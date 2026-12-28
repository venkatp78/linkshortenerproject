import { Link2 } from 'lucide-react'
import { Show, UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import { Suspense } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <nav
          aria-label="Dashboard navigation"
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8"
        >
          <Link
            className="inline-flex items-center gap-2.5"
            href="/"
            aria-label="Linklet home"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Link2 aria-hidden="true" className="size-5" />
            </span>
            <span className="text-xl font-semibold tracking-tight">linklet</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense fallback={null}>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </Suspense>
          </div>
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-8 sm:px-8">
        {children}
      </main>
    </div>
  )
}
