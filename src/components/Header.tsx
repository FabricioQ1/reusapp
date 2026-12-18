import { useState } from 'react';
import { Menu, X, Moon, Sun, Recycle, LogOut, UserCircle, BadgeCheck, Store, ShoppingBag, PlayCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useDemo, type DemoRole } from '@/context/DemoContext';

export type Page = 'home' | 'market' | 'sell' | 'orders' | 'tracking' | 'auth';

type Props = {
  current: Page;
  onNavigate: (p: Page) => void;
};

export default function Header({ current, onNavigate }: Props) {
  const { user, profile, isDemo, enterDemo, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const { role, setRole } = useDemo();
  const [open, setOpen] = useState(false);

  const nav: { key: Page; label: string }[] = [
    { key: 'home', label: 'Inicio' },
    { key: 'market', label: 'Mercado' },
    { key: 'sell', label: 'Vender' },
    { key: 'orders', label: 'Mis Pedidos' },
    { key: 'tracking', label: 'Seguimiento' },
  ];

  const go = (p: Page) => {
    onNavigate(p);
    setOpen(false);
  };

  const sellerVerified = !!(profile?.seller_verified || profile?.verified);
  const buyerVerified = !!(profile?.buyer_verified || profile?.verified);

  return (
    <header className="sticky top-0 z-40 border-b border-edge bg-canvas/90 backdrop-blur dark:border-brand-700 dark:bg-brand-900/90">
      <div className="section flex h-16 items-center justify-between gap-4">
        <button onClick={() => go('home')} className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white">
            <Recycle className="h-5 w-5" />
          </span>
          <span className="font-sora text-lg font-bold text-ink dark:text-brand-50">ReUsApp</span>
          <span className="ml-1 hidden rounded-full bg-lime-accent px-2 py-0.5 text-[10px] font-bold text-ink sm:inline">V3</span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <button
              key={n.key}
              onClick={() => go(n.key)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                current === n.key
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-700 dark:text-brand-50'
                  : 'text-muted hover:bg-brand-50 hover:text-ink dark:text-brand-200 dark:hover:bg-brand-800'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isDemo && (
            <span className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-1 text-[11px] font-bold text-ink" title="Estás explorando el prototipo sin cuenta real">
              <PlayCircle className="h-3.5 w-3.5" /> Modo Demo
            </span>
          )}
          <button onClick={toggle} className="btn-ghost !px-2.5" aria-label="Cambiar tema">
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>
          {user ? (
            <>
              <span className="flex items-center gap-1.5 text-sm text-muted dark:text-brand-200">
                <UserCircle className="h-4 w-4" />
                {isDemo ? 'Usuario Demo' : profile?.full_name || 'Cuenta'}
                {sellerVerified && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-700 dark:text-lime-accent" title="Vendedor Verificado">
                    <BadgeCheck className="h-3 w-3" /> V
                  </span>
                )}
                {buyerVerified && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-lime-soft px-1.5 py-0.5 text-[10px] font-semibold text-ink dark:bg-lime-accent/30 dark:text-brand-50" title="Comprador Verificado">
                    <BadgeCheck className="h-3 w-3" /> C
                  </span>
                )}
              </span>
              <button onClick={signOut} className="btn-outline !py-2">
                <LogOut className="h-4 w-4" /> Salir
              </button>
            </>
          ) : (
            <>
              <button onClick={enterDemo} className="btn-accent !py-2">
                <PlayCircle className="h-4 w-4" /> Probar en Modo Demo (Sin registro)
              </button>
              <button onClick={() => go('auth')} className="btn-outline !py-2">
                Crear cuenta o entrar
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          className="btn-ghost !px-2.5 md:hidden"
          aria-label="Menú"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Demo tabs en tiempo real */}
      <div className="border-t border-edge bg-brand-50/60 dark:border-brand-700 dark:bg-brand-800/40">
        <div className="section flex items-center gap-2 py-2">
          <span className="hidden text-[11px] font-semibold uppercase tracking-wide text-brand-600 dark:text-lime-accent sm:inline">
            Demo en vivo:
          </span>
          <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-white p-1 dark:bg-brand-900 sm:flex-none">
            {([
              { r: 'comprador' as DemoRole, label: 'Vista Comprador', icon: ShoppingBag },
              { r: 'vendedor' as DemoRole, label: 'Vista Vendedor', icon: Store },
            ]).map((t) => (
              <button
                key={t.r}
                onClick={() => setRole(t.r)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  role === t.r
                    ? 'bg-brand-500 text-white shadow-sm'
                    : 'text-muted hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-brand-800'
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
          {isDemo && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-1 text-[11px] font-bold text-ink md:hidden">
              <PlayCircle className="h-3.5 w-3.5" /> Modo Demo
            </span>
          )}
        </div>
      </div>

      {open && (
        <div className="border-t border-edge bg-canvas px-4 py-3 dark:border-brand-700 dark:bg-brand-900 md:hidden">
          {isDemo && (
            <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-lime-soft px-3 py-1.5 text-xs font-bold text-ink">
              <PlayCircle className="h-4 w-4" /> Modo Demo · sin cuenta real
            </p>
          )}
          <nav className="flex flex-col gap-1">
            {nav.map((n) => (
              <button
                key={n.key}
                onClick={() => go(n.key)}
                className={`rounded-lg px-3 py-3 text-left text-base font-medium ${
                  current === n.key
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-700 dark:text-brand-50'
                    : 'text-ink dark:text-brand-50'
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="mt-3 flex items-center gap-2 border-t border-edge pt-3 dark:border-brand-700">
            <button onClick={toggle} className="btn-ghost flex-1">
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              {theme === 'light' ? 'Oscuro' : 'Claro'}
            </button>
            {user ? (
              <button onClick={signOut} className="btn-outline flex-1">
                <LogOut className="h-4 w-4" /> Salir
              </button>
            ) : (
              <button onClick={() => go('auth')} className="btn-primary flex-1">
                Entrar
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
