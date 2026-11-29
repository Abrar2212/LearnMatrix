import { useMemo, useState } from 'react';
import { BarList, countBy, niceMax } from '../../components/dashboard/DashboardCharts';

type Status = 'PENDING' | 'APPROVED' | 'REJECTED';
interface Dated { createdAt: string }

const WEEKS = 12;
const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;

/** New problems and applications per week (weeks start Monday) for the last WEEKS weeks, oldest first. */
export function perWeek(problems: Dated[], applications: Dated[], today = new Date()) {
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 7 * (WEEKS - 1));
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const from = new Date(start);
    from.setDate(start.getDate() + 7 * i);
    return { from, problems: 0, applications: 0 };
  });
  const place = (iso: string, key: 'problems' | 'applications') => {
    const at = new Date(iso);
    for (let i = WEEKS - 1; i >= 0; i--) {
      if (at >= weeks[i].from) { weeks[i][key]++; return; }
    }
  };
  problems.forEach(p => place(p.createdAt, 'problems'));
  applications.forEach(a => place(a.createdAt, 'applications'));
  return weeks;
}

export function WeeklyIntake({ problems, applications }: { problems: Dated[]; applications: Dated[] }) {
  const weeks = useMemo(() => perWeek(problems, applications), [problems, applications]);
  const [active, setActive] = useState<number | null>(null);
  const totals = weeks.map(w => w.problems + w.applications);
  const total = totals.reduce((a, b) => a + b, 0);
  const max = niceMax(Math.max(...totals));
  const range = `${shortDate(weeks[0].from)} – ${shortDate(new Date())}`;

  return (
    <section className="adm-panel adm-chart adm-span-2">
      <div className="adm-chart-head">
        <div>
          <p className="adm-eyebrow">Intake</p>
          <h2 className="adm-chart-title">New submissions per week</h2>
          <p className="adm-chart-sub">{range}</p>
        </div>
        <ul className="adm-legend">
          <li><span className="adm-swatch adm-series-1" />Problems</li>
          <li><span className="adm-swatch adm-series-2" />Applications</li>
        </ul>
      </div>

      {total === 0 ? (
        <p className="adm-empty">Nothing submitted in the last {WEEKS} weeks.</p>
      ) : (
        <>
          <div className="adm-plot" onMouseLeave={() => setActive(null)}>
            {[0, max / 2, max].filter(Number.isInteger).map(t => (
              <div key={t} className="adm-gridline" style={{ bottom: `${(t / max) * 100}%` }}><span>{t}</span></div>
            ))}
            <div className="adm-cols">
              {weeks.map((w, i) => (
                <div
                  key={i}
                  className={`adm-col ${active === i ? 'is-active' : ''}`}
                  tabIndex={0}
                  aria-label={`Week of ${shortDate(w.from)}: ${count(w.problems, 'problem')}, ${count(w.applications, 'application')}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                >
                  <div className="adm-stack" style={{ height: `${(totals[i] / max) * 100}%` }}>
                    {w.applications > 0 && <span className="adm-seg adm-series-2" style={{ flexGrow: w.applications }} />}
                    {w.problems > 0 && <span className="adm-seg adm-series-1" style={{ flexGrow: w.problems }} />}
                  </div>
                </div>
              ))}
            </div>
            {active !== null && (
              <div
                className={`adm-tooltip ${active >= WEEKS / 2 ? 'is-left' : ''}`}
                role="status"
                style={{
                  left: `${((active + 0.5) / WEEKS) * 100}%`,
                  // beside the column, level with its top, so it never hides the bar being read
                  bottom: `clamp(0px, calc(${(totals[active] / max) * 100}% - 36px), calc(100% - 72px))`,
                }}
              >
                <strong>Week of {shortDate(weeks[active].from)}</strong>
                <span><i className="adm-swatch adm-series-1" />{count(weeks[active].problems, 'problem')}</span>
                <span><i className="adm-swatch adm-series-2" />{count(weeks[active].applications, 'application')}</span>
              </div>
            )}
          </div>
          <div className="adm-axis" aria-hidden="true">
            {weeks.map((w, i) => <span key={i}>{i % 3 === 0 ? shortDate(w.from) : ''}</span>)}
          </div>
        </>
      )}

      <table className="adm-sr-only">
        <caption>New problems and applications per week</caption>
        <thead><tr><th>Week of</th><th>Problems</th><th>Applications</th></tr></thead>
        <tbody>
          {weeks.map((w, i) => <tr key={i}><td>{shortDate(w.from)}</td><td>{w.problems}</td><td>{w.applications}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
}

const STATUS: { key: Status; label: string; icon: string }[] = [
  { key: 'PENDING', label: 'Pending', icon: 'fa-hourglass-half' },
  { key: 'APPROVED', label: 'Approved', icon: 'fa-check' },
  { key: 'REJECTED', label: 'Rejected', icon: 'fa-xmark' },
];

/** One whole split by review status: a tall segmented bar with the count printed in each part that has room. */
function StatusSplit({ title, items }: { title: string; items: { status: Status }[] }) {
  const parts = STATUS.map(s => ({ ...s, n: items.filter(i => i.status === s.key).length }));
  const total = items.length;
  return (
    <div className="adm-split">
      <div className="adm-split-head">
        <h3>{title}</h3>
        <span>{total} total</span>
      </div>
      {total === 0 ? (
        <p className="adm-empty adm-empty--small">None yet.</p>
      ) : (
        <div className="adm-split-bar" role="img" aria-label={`${title}: ${parts.map(p => `${p.n} ${p.label.toLowerCase()}`).join(', ')}`}>
          {parts.filter(p => p.n > 0).map(p => (
            <span
              key={p.key}
              className={`adm-split-part adm-status-${p.key.toLowerCase()}`}
              style={{ flexGrow: p.n }}
              title={`${p.label}: ${p.n} (${Math.round((p.n / total) * 100)}%)`}
            >
              {p.n / total >= 0.12 && p.n}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ReviewOutcomes({ problems, applications }: { problems: { status: Status }[]; applications: { status: Status }[] }) {
  return (
    <section className="adm-panel adm-chart">
      <p className="adm-eyebrow">Pipeline</p>
      <h2 className="adm-chart-title">Review outcomes</h2>
      <StatusSplit title="Problems" items={problems} />
      <StatusSplit title="Applications" items={applications} />
      <ul className="adm-legend adm-legend--status">
        {STATUS.map(s => (
          <li key={s.key}><i className={`fas ${s.icon} adm-status-icon adm-status-${s.key.toLowerCase()}`} />{s.label}</li>
        ))}
      </ul>
    </section>
  );
}

export function ProblemMix({ problems }: { problems: { difficulty: string; creatorUsername?: string }[] }) {
  const difficulty = (['EASY', 'MEDIUM', 'HARD'] as const).map(
    d => [d[0] + d.slice(1).toLowerCase(), problems.filter(p => p.difficulty === d).length] as [string, number],
  );
  const authors = useMemo(() => countBy(problems.map(p => p.creatorUsername || 'Unknown')).slice(0, 5), [problems]);
  return (
    <section className="adm-panel adm-chart adm-bars">
      <p className="adm-eyebrow">Library</p>
      <BarList title="Problems by difficulty" rows={problems.length ? difficulty : []} empty="No problems yet." />
      <BarList title="Top authors" rows={authors} empty="No authors yet." />
    </section>
  );
}
