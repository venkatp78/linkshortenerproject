import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Link2,
  MousePointer2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Suspense } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const features = [
  {
    icon: Link2,
    title: 'Short, memorable links',
    description:
      'Turn long URLs into clean links that are easy to share anywhere.',
  },
  {
    icon: BarChart3,
    title: 'A clearer picture',
    description:
      'Keep an eye on how your links are doing, all from one simple place.',
  },
  {
    icon: ShieldCheck,
    title: 'Made for everyday sharing',
    description:
      'Create links for your projects, campaigns, and everything in between.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Bring your long link',
    description: 'Paste in the URL you want to make easier to share.',
  },
  {
    number: '02',
    title: 'Make it yours',
    description: 'Create a short, recognizable link for the moment.',
  },
  {
    number: '03',
    title: 'Share it everywhere',
    description: 'Post it, send it, and keep everything organized.',
  },
]

function BrandMark() {
  return (
    <a className="inline-flex items-center gap-2.5" href="#top" aria-label="Linklet home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Link2 aria-hidden="true" className="size-5" />
      </span>
      <span className="text-xl font-semibold tracking-tight">linklet</span>
    </a>
  )
}

function LinkPreview() {
  return (
    <Card className="mx-auto w-full max-w-5xl shadow-xl shadow-foreground/5">
      <CardHeader className="border-b">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Link2 aria-hidden="true" className="size-5" />
          </div>
          <div className="grid gap-1">
            <CardTitle>Your links, at a glance</CardTitle>
            <CardDescription>A tidy home for the links you share.</CardDescription>
          </div>
        </div>
        <CardAction>
          <Badge variant="secondary">Sample workspace</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-3 pt-1">
        <div className="grid gap-3 rounded-xl border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="grid min-w-0 gap-1">
            <span className="text-xs font-medium text-muted-foreground">SHORT LINK</span>
            <span className="truncate font-medium">linklet.app/spring-launch</span>
            <span className="truncate text-sm text-muted-foreground">
              yourbrand.com/collections/spring-launch?ref=newsletter
            </span>
          </div>
          <Badge variant="outline">
            <Check data-icon="inline-start" />
            Ready to share
          </Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-background">
              <MousePointer2 aria-hidden="true" className="size-5 text-muted-foreground" />
            </div>
            <div className="grid gap-1">
              <span className="text-sm font-medium">Link activity</span>
              <span className="text-xs text-muted-foreground">Keep your links in view</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-background">
              <Sparkles aria-hidden="true" className="size-5 text-muted-foreground" />
            </div>
            <div className="grid gap-1">
              <span className="text-sm font-medium">One simple workspace</span>
              <span className="text-xs text-muted-foreground">Everything in one place</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  return (
    <div id="top" className="flex flex-1 flex-col">
      <header className="border-b">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8"
        >
          <BrandMark />
          <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a className="transition-colors hover:text-foreground" href="#features">
              Features
            </a>
            <a className="transition-colors hover:text-foreground" href="#how-it-works">
              How it works
            </a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense fallback={null}>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <Button variant="ghost" size="sm">Log in</Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button size="sm">
                    Get started
                    <ArrowUpRight data-icon="inline-end" />
                  </Button>
                </SignUpButton>
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </Suspense>
          </div>
        </nav>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="px-5 pb-20 pt-20 sm:px-8 sm:pb-24 sm:pt-28">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
              <Sparkles data-icon="inline-start" />
              A little link goes a long way
            </Badge>
            <h1 className="max-w-3xl text-balance text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
              Make every link
              <br />
              <span className="text-muted-foreground">a better one.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
              Turn long, messy URLs into short links that are easy to share,
              simple to manage, and ready to go places.
            </p>
            <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
              <SignUpButton mode="modal">
                <Button size="lg">
                  Create your first link
                  <ArrowRight data-icon="inline-end" />
                </Button>
              </SignUpButton>
              <a className={buttonVariants({ variant: 'outline', size: 'lg' })} href="#how-it-works">
                See how it works
              </a>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              A simpler way to share starts here.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-5xl sm:mt-20">
            <LinkPreview />
          </div>
        </section>

        <section id="features" className="border-y bg-muted/30 px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="text-sm font-medium text-muted-foreground">A better way to link</p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Less link wrangling.
                <br className="hidden sm:block" /> More getting-things-done.
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                Everything you need to make sharing links feel effortless.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="h-full">
                  <CardHeader>
                    <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon aria-hidden="true" className="size-5" />
                    </div>
                    <CardTitle>{title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="leading-6">{description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:items-start">
              <div className="max-w-md">
                <p className="text-sm font-medium text-muted-foreground">Three simple steps</p>
                <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  From long link to let&apos;s go.
                </h2>
                <p className="mt-4 leading-7 text-muted-foreground">
                  No complicated setup. Just a straightforward way to share
                  links that look good wherever they land.
                </p>
                <a className="mt-7 inline-flex items-center gap-2 text-sm font-medium hover:underline" href="#top">
                  Give it a try
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </div>
              <div className="grid gap-0">
                {steps.map(({ number, title, description }, index) => (
                  <div key={number}>
                    <div className="flex gap-5 py-6">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                        {number}
                      </span>
                      <div className="grid gap-1.5">
                        <h3 className="font-medium">{title}</h3>
                        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
                      </div>
                    </div>
                    {index < steps.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-3xl bg-primary px-7 py-10 text-primary-foreground sm:px-12 sm:py-14 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-primary-foreground/70">Ready when you are</p>
              <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                Make your next link a little shorter.
              </h2>
              <p className="mt-3 leading-7 text-primary-foreground/70">
                Get started with a cleaner way to share what matters.
              </p>
            </div>
            <SignUpButton mode="modal">
              <Button variant="secondary" size="lg">
                Get started
                <ArrowRight data-icon="inline-end" />
              </Button>
            </SignUpButton>
          </div>
        </section>
      </main>

      <footer className="border-t px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <BrandMark />
          <p className="text-sm text-muted-foreground">
            Short links. Clear head.
          </p>
          <a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="#top">
            Back to top
          </a>
        </div>
      </footer>
    </div>
  )
}
