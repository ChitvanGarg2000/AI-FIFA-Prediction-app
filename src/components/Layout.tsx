import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const links = [
  { to: '/', label: 'Matches' },
  { to: '/teams', label: 'Teams' },
  { to: '/my-predictions', label: 'My Predictions' },
]

function NavButton({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation()
  const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <Button
      asChild
      variant="ghost"
      className={cn(
        'text-foreground',
        isActive &&
          'bg-primary text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground',
      )}
    >
      <NavLink to={to} end={to === '/'}>
        {label}
      </NavLink>
    </Button>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <nav className="flex h-14 items-center justify-between px-4">
          <NavLink to="/" className="flex items-center gap-2">
            <img src="/favicon.svg" alt="AI FIFA Prediction logo" className="h-7 w-7" />
            <span className="text-sm font-semibold text-foreground">AI FIFA Prediction</span>
          </NavLink>
          <div className="flex items-center gap-2">
            {links.map((link) => (
              <NavButton key={link.to} {...link} />
            ))}
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <Outlet />
      </main>
    </div>
  )
}
