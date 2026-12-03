export default function Footer() {
  return (
    <footer className="text-center py-4">
      <p className="mb-1 text-sm text-gray-600">
        &copy; 2026{' '}
        <a
          href="https://github.com/francolloveras"
          target="_blank"
          referrerPolicy="no-referrer"
          className="hover:text-gray-900 transition-colors"
        >
          Franco Lloveras
        </a>
      </p>
      <p className="text-xs text-gray-500">
        Los datos e información publicados en esta página son propiedad de{' '}
        <a
          href="https://www.compragamer.com"
          target="_blank"
          referrerPolicy="no-referrer"
          className="font-medium hover:text-gray-900 transition-colors"
        >
          Compra Gamer
        </a>
        {'.'}
      </p>
      <p className="text-xs text-gray-500">
        Este sitio no comercializa ni vende productos. Su contenido se ofrece únicamente con fines informativos.
      </p>
    </footer>
  )
}
