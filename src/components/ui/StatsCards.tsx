import type { Product } from '../../types';

interface StatsCardsProps {
  products: Product[];
}

export default function StatsCards({ products }: StatsCardsProps) {
  const total = products.length;
  const porRevisar = products.filter((p) => p.status === 'Por revisar').length;
  const prioritario = products.filter((p) => p.priority === 'Alta').length;
  const alertas = products.filter((p) => p.price_alert_enabled).length;

  const cards = [
    { label: 'Total productos', value: total, icon: '\uD83D\uDCE6' },
    { label: 'Por revisar', value: porRevisar, icon: '\uD83D\uDD0D' },
    { label: 'Prioritario', value: prioritario, icon: '\u26A0\uFE0F' },
    { label: 'Alertas activas', value: alertas, icon: '\uD83D\uDD14' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl p-4 flex items-center gap-4"
          style={{ background: 'var(--oneui-surface)', border: '1px solid var(--oneui-border)' }}
        >
          <span className="text-2xl">{card.icon}</span>
          <div>
            <p className="text-2xl font-bold m-0" style={{ color: 'var(--oneui-text-primary)' }}>
              {card.value}
            </p>
            <p className="text-xs m-0 mt-0.5" style={{ color: 'var(--oneui-text-secondary)' }}>
              {card.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
