import type { Pack, Rule } from '../types';

interface PackDetailProps {
  pack: Pack;
  rules: Rule[];
}

export function PackDetail({ pack, rules }: PackDetailProps) {
  const rule = rules.find((r) => r.Id === pack.RuleId) ?? null;

  return (
    <section className="pack-detail">
      {/* Pack fields */}
      <h2 className="pack-detail__title">{pack.Name || pack.Id}</h2>
      <table className="pack-detail__meta-table">
        <tbody>
          <FieldRow label="Id" value={pack.Id} />
          <FieldRow label="Name" value={pack.Name} />
          <FieldRow
            label="Link"
            value={
              pack.Link ? (
                <a href={pack.Link} target="_blank" rel="noopener noreferrer">
                  {pack.Link}
                </a>
              ) : (
                '—'
              )
            }
          />
          <FieldRow label="Path" value={pack.Path || '—'} />
          <FieldRow label="Items Path" value={pack.ItemsPath || '—'} />
          <FieldRow label="Rule Id" value={pack.RuleId || '—'} />
        </tbody>
      </table>

      {/* Referenced rule */}
      <div className="pack-detail__section">
        <h3 className="pack-detail__section-heading">Rule</h3>
        {rule ? (
          <table className="pack-detail__meta-table">
            <tbody>
              <FieldRow label="Id" value={rule.Id} />
              <FieldRow label="Name" value={rule.Name} />
              <FieldRow label="Item Regexp" value={rule.ItemRegexp || '—'} />
              <FieldRow label="Pack Regexp" value={rule.PackRegexp || '—'} />
            </tbody>
          </table>
        ) : (
          <p className="pack-detail__empty">No matching rule found for RuleId "{pack.RuleId}".</p>
        )}
      </div>

      {/* Items table */}
      <div className="pack-detail__section">
        <h3 className="pack-detail__section-heading">Items ({pack.Items?.length ?? 0})</h3>
        {pack.Items && pack.Items.length > 0 ? (
          <div className="pack-detail__table-scroll">
            <table className="pack-detail__items-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Link</th>
                  <th>Marked</th>
                  <th>Id</th>
                </tr>
              </thead>
              <tbody>
                {pack.Items.map((item) => (
                  <tr key={item.Id}>
                    <td>{item.Name || '—'}</td>
                    <td>
                      {item.Link ? (
                        <a href={item.Link} target="_blank" rel="noopener noreferrer">
                          {item.Link}
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="pack-detail__checkbox-cell">
                      <input type="checkbox" checked={item.IsMarked} readOnly />
                    </td>
                    <td className="pack-detail__id-cell">{item.Id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="pack-detail__empty">This pack has no items.</p>
        )}
      </div>
    </section>
  );
}

// Helper for two-column label/value rows
function FieldRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <tr>
      <th className="pack-detail__field-label">{label}</th>
      <td className="pack-detail__field-value">{value}</td>
    </tr>
  );
}
