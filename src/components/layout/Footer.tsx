export default function Footer() {
  return (
    <footer className="py-8 text-center text-sm border-t border-[var(--oneui-border)]" style={{ color: 'var(--oneui-text-secondary)', background: 'var(--oneui-surface)' }}>
      <div className="max-w-7xl mx-auto px-4">
        <p>&copy; {new Date().getFullYear()} Carrito Universal. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
