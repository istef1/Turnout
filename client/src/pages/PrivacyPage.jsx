import { Link } from 'react-router-dom';
import Logo from '../components/Logo';

// Politica de confidențialitate (RF27), pagină publică.
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <Link to="/autentificare" aria-label="Înapoi la autentificare">
        <Logo />
      </Link>
      <h1 className="display mt-10 text-4xl md:text-6xl">Politica de confidențialitate</h1>
      <div className="card mt-8 space-y-5 bg-white p-6 leading-7 md:p-8">
        <p>Turnout păstrează doar datele necesare pentru organizarea voluntariatului: numele, adresa de e-mail, telefonul și localitatea (opționale), participările la evenimente și donațiile simulate.</p>
        <p><strong>Acorduri.</strong> Acordul pentru datele esențiale este necesar pentru cont. Acordurile pentru comunicări și pentru analiză sunt opționale și pot fi retrase oricând din pagina „Datele mele”. Pentru fiecare donație se cere un acord separat.</p>
        <p><strong>Drepturile tale.</strong> Poți descărca toate datele tale în format JSON și poți cere ștergerea contului. Contul se dezactivează imediat, iar datele personale sunt anonimizate în maximum 30 de zile. Rapoartele păstrează doar totaluri anonime.</p>
        <p><strong>Plăți.</strong> Donațiile sunt simulate. Aplicația nu cere și nu salvează date de card.</p>
        <p><strong>Acces.</strong> Datele voluntarilor sunt văzute doar de coordonatori și de administratorul ONG-ului. Exporturile și descărcările de date sunt salvate în jurnalul de audit.</p>
      </div>
    </main>
  );
}
