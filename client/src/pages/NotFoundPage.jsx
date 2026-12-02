import { Link } from 'react-router-dom';
import Sparkle from '../components/Sparkle';

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-20 text-center">
      <Sparkle className="mx-auto size-12 text-brand" />
      <p className="display mt-4 text-8xl">404</p>
      <h1 className="display mt-3 text-3xl">Pagina nu există</h1>
      <Link to="/" className="mt-8 inline-block rounded-full border-2 border-ink bg-brand px-6 py-3 font-bold text-white shadow-brut transition hover:-translate-y-0.5">
        Înapoi la început
      </Link>
    </main>
  );
}
