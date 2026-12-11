import { MapPin, Package, BadgeCheck, CalendarClock, Layers } from 'lucide-react';
import type { Listing } from '@/lib/supabase';
import { formatSoles, formatDateLima, MATERIAL_EMOJI, MATERIAL_LABELS } from '@/lib/format';

type Props = { listing: Listing; onClick: () => void };

export default function ListingCard({ listing, onClick }: Props) {
  const title = listing.other || MATERIAL_LABELS[listing.material];
  const unitPrice = listing.qty > 0 ? Math.round(listing.price_cents / listing.qty) : listing.price_cents;
  const lotMin = listing.lot_min ?? listing.qty;
  const lotTotal = listing.lot_total ?? listing.qty;
  const isAgro = listing.material === 'sandia' || listing.material === 'cana' || listing.material === 'arroz';

  return (
    <button
      onClick={onClick}
      className="card group flex flex-col gap-3 text-left transition hover:border-brand-300 hover:bg-brand-50/50 dark:hover:border-brand-500 dark:hover:bg-brand-700/40"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl dark:bg-brand-700">
            {MATERIAL_EMOJI[listing.material]}
          </span>
          <div>
            <h3 className="font-sora font-semibold leading-tight text-ink dark:text-brand-50">{title}</h3>
            <p className="text-xs text-muted dark:text-brand-200">{MATERIAL_LABELS[listing.material]}</p>
          </div>
        </div>
        <span className="badge">Activa</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted dark:text-brand-200">
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-brand-700 dark:bg-brand-700 dark:text-brand-50" title="Vendedor Verificado">
          <BadgeCheck className="h-3 w-3" /> Vendedor verificado
        </span>
        {listing.quality && (
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3 w-3" /> {listing.quality}
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-sm text-muted dark:text-brand-200">
        <span className="flex items-center gap-1">
          <Package className="h-4 w-4" />
          {lotTotal} {listing.unit}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {listing.zone}
        </span>
      </div>

      {isAgro && listing.available_until && (
        <p className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-lime-accent">
          <CalendarClock className="h-3.5 w-3.5" /> Disponible hasta {formatDateLima(listing.available_until)}
        </p>
      )}

      <div className="mt-auto flex items-end justify-between gap-2">
        <div>
          <p className="font-sora text-xl font-bold text-brand-600 dark:text-lime-accent">{formatSoles(listing.price_cents)}</p>
          <p className="text-[11px] text-muted dark:text-brand-200">Lote desde {lotMin} {listing.unit} · {formatSoles(unitPrice)}/{listing.unit}</p>
        </div>
      </div>
    </button>
  );
}
