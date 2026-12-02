import Badge from './Badge';
import Decor from './Decor';

// Antetul paginilor: insignă, titlu mare cu majuscule și decor în dreapta.
export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="overflow-hidden border-b-2 border-ink bg-paper">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-5 py-10 md:px-8 md:py-14">
        <div className="min-w-0">
          <Badge>{eyebrow}</Badge>
          <h1 className="display mt-6 text-4xl md:text-6xl">{title}</h1>
          {description && <p className="mt-5 max-w-xl text-base leading-7 text-zinc-700">{description}</p>}
          {action && <div className="mt-6">{action}</div>}
        </div>
        <Decor className="-mb-6 hidden shrink-0 lg:block" />
      </div>
    </div>
  );
}
