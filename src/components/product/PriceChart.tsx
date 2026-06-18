import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface PriceChartProps {
  priceHistory: string;
  currentPrice: number;
  currency: string;
}

interface DataPoint {
  date: Date;
  price: number;
  label: string;
}

function formatCurrency(value: number, currency: string): string {
  if (currency === 'USD' || currency === '$') return '$' + value.toFixed(2);
  return value.toFixed(2) + ' ' + currency;
}

function parsePriceHistory(raw: string): DataPoint[] {
  if (!raw) return [];
  const parts = raw.split(',').filter(Boolean);
  return parts.map((entry) => {
    const [ts, pr] = entry.split(':');
    const timestamp = parseInt(ts, 10);
    const price = parseFloat(pr);
    const d = new Date(timestamp * 1000);
    if (isNaN(timestamp) || isNaN(price) || isNaN(d.getTime())) return null;
    return {
      date: d,
      price,
      label: d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
    };
  }).filter(Boolean) as DataPoint[];
}

export default function PriceChart({ priceHistory, currentPrice, currency }: PriceChartProps) {
  const data = useMemo(() => parsePriceHistory(priceHistory), [priceHistory]);
  const allPoints = useMemo(() => {
    const pts = [...data];
    if (pts.length === 0 || pts[pts.length - 1].price !== currentPrice) {
      pts.push({ date: new Date(), price: currentPrice, label: 'Hoy' });
    }
    return pts;
  }, [data, currentPrice]);

  const primaryColor = 'var(--oneui-primary)';

  if (allPoints.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-sm" style={{ color: 'var(--oneui-text-secondary)' }}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7 16l4-4 4 4 5-5" />
        </svg>
        No hay historial de precios
      </div>
    );
  }

  const minPrice = Math.min(...allPoints.map((d) => d.price));
  const maxPrice = Math.max(...allPoints.map((d) => d.price));
  const padding = (maxPrice - minPrice) * 0.15 || maxPrice * 0.1;

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={allPoints} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--oneui-border)" opacity={0.4} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--oneui-text-secondary)' }}
            axisLine={{ stroke: 'var(--oneui-border)' }}
            tickLine={false}
          />
          <YAxis
            domain={[Math.max(0, minPrice - padding), maxPrice + padding]}
            tick={{ fontSize: 11, fill: 'var(--oneui-text-secondary)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatCurrency(v, currency)}
            width={70}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--oneui-surface)',
              border: '1px solid var(--oneui-border)',
              borderRadius: 12,
              boxShadow: 'var(--oneui-shadow)',
              fontSize: 13,
            }}
            labelStyle={{ color: 'var(--oneui-text-primary)', fontWeight: 600, marginBottom: 4 }}
            formatter={(value: number) => [formatCurrency(value, currency), 'Precio']}
            labelFormatter={(_label: string, payload: any[]) => {
              if (!payload?.length) return '';
              const pt = payload[0].payload as DataPoint;
              return pt.date.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              });
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke={primaryColor}
            strokeWidth={2}
            dot={{ r: 4, fill: primaryColor, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: primaryColor, strokeWidth: 2, stroke: 'var(--oneui-surface)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
