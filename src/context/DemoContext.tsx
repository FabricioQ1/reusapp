import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Listing } from '@/lib/supabase';
import { tieredFeeCents } from '@/lib/format';

export type DemoRole = 'vendedor' | 'comprador';

export type DemoUpdate = {
  step: number;
  time: string;
  state: string;
  note: string;
  location: string;
};

export type DemoOrder = {
  code: string;
  title: string;
  seller: string;
  photo: string;
  qty: number;
  unit: string;
  subtotal_cents: number;
  fee_cents: number;
  freight_cents: number;
  total_cents: number;
  eta: string;
  step: number;
  receiptStatus: 'adjuntada' | 'pendiente';
  receiptKind: string;
  updates: DemoUpdate[];
};

type DemoContextType = {
  role: DemoRole;
  setRole: (r: DemoRole) => void;
  demoOrders: DemoOrder[];
  addDemoOrder: (listing: Listing, qty: number, receiptKind: string, docNumber: string) => DemoOrder;
  advanceDemoOrder: (code: string) => void;
};

const nowLabel = () =>
  new Date().toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const SEED_ORDERS: DemoOrder[] = [
  {
    code: '#REU-1042',
    title: 'Descarte de sandía para alimento animal',
    seller: 'Fundo Virú Sur',
    photo: 'https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg',
    qty: 10,
    unit: 'jabas',
    subtotal_cents: 2000,
    fee_cents: 160,
    freight_cents: 200,
    total_cents: 2360,
    eta: '2026-12-14',
    step: 2,
    receiptStatus: 'adjuntada',
    receiptKind: 'Boleta de venta',
    updates: [
      { step: 1, time: '10 dic, 09:15', state: 'Pedido confirmado (Pago recibido)', note: 'Pago asegurado en custodia', location: 'ReUsApp' },
      { step: 2, time: '10 dic, 14:40', state: 'En preparación', note: 'Vendedor empaquetando y emitiendo boleta SUNAT', location: 'Fundo Virú Sur' },
    ],
  },
  {
    code: '#REU-1039',
    title: 'Retazos de cuero para artesanía',
    seller: 'Taller Cueros del Norte',
    photo: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg',
    qty: 20,
    unit: 'kg',
    subtotal_cents: 3000,
    fee_cents: 240,
    freight_cents: 150,
    total_cents: 3390,
    eta: '2026-12-15',
    step: 1,
    receiptStatus: 'pendiente',
    receiptKind: 'Boleta de venta',
    updates: [
      { step: 1, time: '11 dic, 08:02', state: 'Pedido confirmado (Pago recibido)', note: 'Pago asegurado en custodia', location: 'ReUsApp' },
    ],
  },
];

const TRACKING_STATES = [
  'Pedido confirmado (Pago recibido)',
  'En preparación',
  'En camino',
  'Entregado',
];

const TRACKING_NOTES = [
  'Pago asegurado en custodia',
  'Vendedor empaquetando y emitiendo boleta SUNAT',
  'Despachado hacia el comprador / punto de entrega',
  'Pedido recibido conforme',
];

const DemoContext = createContext<DemoContextType>({
  role: 'comprador',
  setRole: () => {},
  demoOrders: SEED_ORDERS,
  addDemoOrder: () => SEED_ORDERS[0],
  advanceDemoOrder: () => {},
});

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<DemoRole>('comprador');
  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>(() => {
    try {
      const saved = localStorage.getItem('reusapp-demo-orders');
      return saved ? (JSON.parse(saved) as DemoOrder[]) : SEED_ORDERS;
    } catch {
      return SEED_ORDERS;
    }
  });

  useEffect(() => {
    localStorage.setItem('reusapp-demo-orders', JSON.stringify(demoOrders));
  }, [demoOrders]);

  const addDemoOrder = (listing: Listing, qty: number, receiptKind: string, docNumber: string): DemoOrder => {
    const unitPrice = listing.qty > 0 ? listing.price_cents / listing.qty : listing.price_cents;
    const subtotal = Math.round(unitPrice * qty);
    const fee = tieredFeeCents(subtotal);
    const freight = listing.freight_share_cents ?? 0;
    const code = `#REU-${1043 + demoOrders.length}`;
    const order: DemoOrder = {
      code,
      title: listing.other || 'Sobrante',
      seller: listing.zone,
      photo: (listing.photos && listing.photos[0]) || 'https://images.pexels.com/photos/2796250/pexels-photo-2796250.jpeg',
      qty,
      unit: listing.unit ?? 'unidades',
      subtotal_cents: subtotal,
      fee_cents: fee,
      freight_cents: freight,
      total_cents: subtotal + fee + freight,
      eta: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      step: 1,
      receiptStatus: 'pendiente',
      receiptKind: receiptKind === 'factura' ? 'Factura' : 'Boleta de venta',
      updates: [
        {
          step: 1,
          time: nowLabel(),
          state: TRACKING_STATES[0],
          note: docNumber ? `Pago asegurado · Doc: ${docNumber}` : TRACKING_NOTES[0],
          location: 'ReUsApp',
        },
      ],
    };
    setDemoOrders((prev) => [order, ...prev]);
    return order;
  };

  const advanceDemoOrder = (code: string) => {
    setDemoOrders((prev) =>
      prev.map((o) => {
        if (o.code !== code || o.step >= 4) return o;
        const next = o.step + 1;
        const receiptStatus = next >= 2 ? ('adjuntada' as const) : o.receiptStatus;
        return {
          ...o,
          step: next,
          receiptStatus,
          updates: [
            ...o.updates,
            {
              step: next,
              time: nowLabel(),
              state: TRACKING_STATES[next - 1],
              note: TRACKING_NOTES[next - 1],
              location: next === 4 ? 'Punto de entrega' : o.seller,
            },
          ],
        };
      })
    );
  };

  return (
    <DemoContext.Provider value={{ role, setRole, demoOrders, addDemoOrder, advanceDemoOrder }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  return useContext(DemoContext);
}

// Helpers de demostración en vivo para los rubros locales
export const DEMO_SCENARIOS = {
  vendedor: {
    title: 'Taller de calzado/cuero "Cueros del Norte"',
    rubro: 'Retazos de cuero por kg',
    org: 'Taller · El Porvenir',
    doc: 'RUC 20481234567',
    liquidacion: 'Recibirás S/ 112.00 (comisión 4% sobre S/ 120 lote parcial de 20 kg)',
  },
  comprador: {
    title: 'Agroexportadora "Fundo Virú Sur"',
    rubro: 'Descarte de cosecha por jabas',
    org: 'Fundo · Virú',
    doc: 'RUC 20512345678',
    liquidacion: 'Pago asegurado en custodia · Depósito programado: 14 Dic 2026',
  },
};

export function waLink(message: string): string {
  const phone = '51999999999'; // número de asistencia ReUsApp (demo)
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
