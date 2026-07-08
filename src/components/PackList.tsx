import type { Pack } from '../types';

interface PackListProps {
  packs: Pack[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function PackList({ packs, selectedId, onSelect }: PackListProps) {
  return (
    <aside className="pack-list">
      <h2 className="pack-list__heading">Packs ({packs.length})</h2>
      <ul className="pack-list__ul">
        {packs.map((pack) => (
          <li
            key={pack.Id}
            className={`pack-list__item${pack.Id === selectedId ? ' pack-list__item--selected' : ''}`}
            onClick={() => onSelect(pack.Id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(pack.Id);
            }}
          >
            <span className="pack-list__name">{pack.Name || pack.Id}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
