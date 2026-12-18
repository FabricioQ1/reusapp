import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { waLink } from '@/context/DemoContext';

export default function WhatsAppFab() {
  const [open, setOpen] = useState(false);

  const helpMsg = 'Hola ReUsApp, necesito ayuda con la plataforma.';
  const publishMsg = 'Hola ReUsApp, quiero publicar un sobrante de forma asistida. ¿Me orientan?';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="card max-w-xs !p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="font-sora text-sm font-semibold text-ink dark:text-brand-50">Asistencia por WhatsApp</p>
            <button onClick={() => setOpen(false)} className="btn-ghost !px-2 !py-1" aria-label="Cerrar">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs text-muted dark:text-brand-200">
            Ayuda, publicación asistida, avisos y soporte directo. Te responde el equipo de ReUsApp.
          </p>
          <p className="mt-1 text-xs font-semibold text-ink dark:text-brand-50">+51 946 442 728</p>
          <div className="mt-3 flex flex-col gap-2">
            <a
              href={waLink(helpMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full !py-2 text-sm"
            >
              <MessageCircle className="h-4 w-4" /> Ayuda general
            </a>
            <a
              href={waLink(publishMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent w-full !py-2 text-sm"
            >
              <MessageCircle className="h-4 w-4" /> Publicación asistida
            </a>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]/40"
        aria-label="Ayuda y publicación asistida por WhatsApp"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-7 w-7" />}
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            1
          </span>
        )}
      </button>
    </div>
  );
}
