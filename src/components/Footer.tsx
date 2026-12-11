import { Recycle } from 'lucide-react';
import type { Page } from './Header';

type Props = { onNavigate: (p: Page) => void };

export default function Footer({ onNavigate }: Props) {
  const cols: { title: string; links: { label: string; page?: Page }[] }[] = [
    {
      title: 'Menú',
      links: [
        { label: 'Inicio', page: 'home' },
        { label: 'Mercado', page: 'market' },
        { label: 'Vender', page: 'sell' },
        { label: 'Mis pedidos', page: 'orders' },
      ],
    },
    {
      title: 'Empresa',
      links: [{ label: 'Qué es ReUsApp', page: 'home' }, { label: 'Para transportistas', page: 'home' }],
    },
    {
      title: 'Ayuda',
      links: [{ label: 'Preguntas frecuentes', page: 'home' }, { label: 'Crear cuenta o entrar', page: 'auth' }],
    },
  ];

  return (
    <footer className="mt-16 border-t border-edge bg-brand-50/60 dark:border-brand-700 dark:bg-brand-800/40">
      <div className="section py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white">
                <Recycle className="h-5 w-5" />
              </span>
              <span className="font-sora text-lg font-bold text-ink dark:text-brand-50">ReUsApp</span>
            </div>
            <p className="mt-3 text-sm text-muted dark:text-brand-200">
              El marketplace de sobrantes de producción en Trujillo y La Libertad.
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-sora text-sm font-semibold text-ink dark:text-brand-50">{c.title}</h4>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <button
                      onClick={() => l.page && onNavigate(l.page)}
                      className="text-sm text-muted hover:text-brand-700 dark:text-brand-200 dark:hover:text-lime-accent"
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 text-xs leading-relaxed text-muted dark:text-brand-200">
          Proyecto del Taller de Creatividad, Innovación y Emprendimiento · UPAO, Trujillo. Prototipo: los pagos son simulados.
          Cada vendedor es responsable de sus obligaciones tributarias ante la SUNAT, incluyendo la emisión de boletas
          o facturas por cada venta concretada a través de la plataforma. ReUsApp opera como intermediario.
        </p>
        <p className="mt-2 text-xs text-muted dark:text-brand-200">
          Usamos cookies para recordar tu sesión y preferencias. No compartimos tus datos.
        </p>
      </div>
    </footer>
  );
}
