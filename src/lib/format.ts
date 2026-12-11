export const formatSoles = (cents: number): string => `S/ ${(cents / 100).toFixed(2)}`;

export const formatSolesFromNumber = (n: number): string => `S/ ${n.toFixed(2)}`;

export const MATERIAL_LABELS: Record<string, string> = {
  melamina: 'Melamina y tableros',
  calzado: 'Cuero y calzado',
  cana: 'Caña de azúcar',
  sandia: 'Agro y cosecha',
  arroz: 'Arroz y alimento animal',
  otro: 'Otro material',
};

export const MATERIAL_EMOJI: Record<string, string> = {
  melamina: '🪵',
  calzado: '👞',
  cana: '🌾',
  sandia: '🍉',
  arroz: '🍚',
  otro: '♻️',
};

export const MATERIAL_OPTIONS = [
  { value: 'melamina', label: 'Melamina y tableros' },
  { value: 'calzado', label: 'Cuero y calzado' },
  { value: 'cana', label: 'Caña de azúcar' },
  { value: 'sandia', label: 'Agro y cosecha' },
  { value: 'arroz', label: 'Arroz y alimento animal' },
  { value: 'otro', label: 'Otro tipo de material' },
] as const;

export const UNITS_BY_RUBRO: Record<string, string[]> = {
  melamina: ['planchas', 'tableros', 'metros', 'kg', 'piezas'],
  calzado: ['kg', 'retazos', 'piezas', 'sacos'],
  cana: ['toneladas', 'sacos', 'kg'],
  sandia: ['jabas', 'kg', 'sacos', 'cajas'],
  arroz: ['sacos', 'kg', 'toneladas'],
  otro: ['kg', 'piezas', 'sacos', 'metros', 'planchas', 'lotes'],
};

export const QUALITY_OPTIONS = ['A - Reuso directo', 'B - Reuso con ajuste', 'C - Reuso limitado', 'Estándar'];

export const RECURRING_OPTIONS = [
  { value: 'única', label: 'Única vez' },
  { value: 'semanal', label: 'Semanal (merma recurrente)' },
  { value: 'quincenal', label: 'Quincenal' },
  { value: 'mensual', label: 'Mensual' },
  { value: 'cosecha', label: 'Por cosecha' },
] as const;

export const QUALITY_CHECKLIST = [
  { key: 'fotos_reales', label: 'Subí fotos reales del sobrante' },
  { key: 'limpieza', label: 'Verificaste que está limpio y seco' },
  { key: 'sin_humedad', label: 'Sin humedad ni hongos' },
  { key: 'medidas_verificadas', label: 'Medidas/cantidad confirmadas' },
  { key: 'sin_plaga', label: 'Sin plagas ni contaminantes' },
  { key: 'peso_verificado', label: 'Peso verificado en balanza' },
  { key: 'frescura', label: 'Frescura apta para el uso declarado' },
];

// Comisión escalonada por volumen
export function tieredFeeCents(subtotalCents: number): number {
  if (subtotalCents <= 10000) return Math.round(subtotalCents * 0.08);
  if (subtotalCents <= 50000) return Math.round(subtotalCents * 0.06);
  if (subtotalCents <= 200000) return Math.round(subtotalCents * 0.04);
  return Math.round(subtotalCents * 0.03);
}

export function feeTierLabel(subtotalCents: number): string {
  if (subtotalCents <= 10000) return '8 % (lote pequeño)';
  if (subtotalCents <= 50000) return '6 % (lote medio)';
  if (subtotalCents <= 200000) return '4 % (lote grande)';
  return '3 % (lote mayorista)';
}

export const TRACKING_STEPS = [
  { step: 1, label: 'Pago asegurado en custodia', icon: 'wallet' },
  { step: 2, label: 'Verificación y recojo en taller/fundo', icon: 'check' },
  { step: 3, label: 'En tránsito', icon: 'truck' },
  { step: 4, label: 'Entregado y conformidad', icon: 'package' },
  { step: 5, label: 'Fondos liberados al vendedor', icon: 'release' },
] as const;

export const ORDER_STEPS = [
  { key: 'creado', label: 'Pedido creado' },
  { key: 'cotizado', label: 'Verificación y recojo' },
  { key: 'pagado', label: 'Pago asegurado' },
  { key: 'transporte', label: 'En tránsito' },
  { key: 'entregado', label: 'Entregado' },
  { key: 'confirmado', label: 'Conformidad' },
  { key: 'liberado', label: 'Fondos liberados' },
] as const;

export const ORDER_STATUS_LABEL: Record<string, string> = {
  creado: 'Pedido creado',
  cotizado: 'Verificación y recojo',
  pagado: 'Pago asegurado',
  transporte: 'En tránsito',
  entregado: 'Entregado',
  confirmado: 'Conformidad registrada',
  liberado: 'Fondos liberados',
};

export function formatDateTimeLima(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('es-PE', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima',
  });
}

export function formatDateLima(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Lima' });
}
