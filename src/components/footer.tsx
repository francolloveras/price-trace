export default function Footer() {
  return (
    <footer className="text-center py-4">
      <p className="text-sm text-gray-600">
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
        Las marcas y logos de{' '}
        <a
          href="https://www.compragamer.com"
          target="_blank"
          referrerPolicy="no-referrer"
          className="hover:text-gray-900 transition-colors"
        >
          compragamer.com
        </a>{' '}
        son propiedad de Newton Station SRL.
      </p>
    </footer>
  )
}
