import { useMemo, useState } from 'react';

export interface ChartSubmission {
  status: string;
  languageName?: string;
  submittedAt: string;
}

const DAYS = 14;

const STATUS_LABELS: Record<string, string> = {
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong answer',
  RUNTIME_ERROR: 'Runtime error',
  TIME_LIMIT_EXCEEDED: 'Time limit',
  COMPILATION_ERROR: 'Compile error',
};

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Submissions per calendar day for the last DAYS days, oldest first. */
function lastDays(submissions: ChartSubmission[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (DAYS - 1 - i));
    return { date, total: 0, accepted: 0 };
  });
  const index = new Map(days.map((d, i) => [dayKey(d.date), i]));
  for (const s of submissions) {
    const i = index.get(dayKey(new Date(s.submittedAt)));
    if (i === undefined) continue;
    days[i].total++;
    if (s.status === 'ACCEPTED') days[i].accepted++;
  }
  return days;
}

/** Count per label, largest first. */
export function countBy(items: string[]): [string, number][] {
  const counts = new Map<string, number>();
  items.forEach(item => counts.set(item, (counts.get(item) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

/** Round the axis top up to a clean number so ticks read 0 / half / top. */
export function niceMax(value: number) {
  if (value <= 4) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(value)));
  return [1, 2, 2.5, 5, 10].map(m => m * step).find(m => m >= value)!;
}

function ActivityChart({ submissions }: { submissions: ChartSubmission[] }) {
  const days = useMemo(() => lastDays(submissions), [submissions]);
  const [active, setActive] = useState<number | null>(null);
  const total = days.reduce((sum, d) => sum + d.total, 0);
  const accepted = days.reduce((sum, d) => sum + d.accepted, 0);
  const max = niceMax(Math.max(...days.map(d => d.total)));
  const ticks = [0, max / 2, max];

  return (
    <section className="dashboard-section chart-card activity-card">
      <div className="chart-head">
        <div>
          <h2 className="chart-title">Activity</h2>
          <p className="chart-subtitle">
            Submissions per day, {shortDate(days[0].date)} – {shortDate(days[DAYS - 1].date)}
          </p>
        </div>
        <div className="chart-summary">
          <span className="chart-summary-value">{total}</span>
          <span className="chart-summary-label">
            {total === 0 ? 'submissions' : `submissions · ${Math.round((accepted / total) * 100)}% accepted`}
          </span>
        </div>
      </div>

      {total === 0 ? (
        <p className="chart-empty">No submissions in the last {DAYS} days. Solve a problem to start your streak.</p>
      ) : (
        <>
          <div className="activity-plot" onMouseLeave={() => setActive(null)}>
            {ticks.map(t => (
              <div key={t} className="activity-gridline" style={{ bottom: `${(t / max) * 100}%` }}>
                <span>{t}</span>
              </div>
            ))}
            <div className="activity-columns">
              {days.map((d, i) => (
                <div
                  key={i}
                  className={`activity-col ${active === i ? 'is-active' : ''}`}
                  tabIndex={0}
                  aria-label={`${shortDate(d.date)}: ${d.total} submissions, ${d.accepted} accepted`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                >
                  {d.total > 0 && <span className="activity-bar" style={{ height: `${(d.total / max) * 100}%` }} />}
                </div>
              ))}
            </div>
            {active !== null && (
              <div
                className="chart-tooltip"
                role="status"
                style={{
                  left: `${((active + 0.5) / DAYS) * 100}%`,
                  // just above the hovered bar, but never above the plot (it would cover the summary)
                  bottom: `min(calc(${(days[active].total / max) * 100}% + 8px), calc(100% - 64px))`,
                }}
              >
                <strong>{shortDate(days[active].date)}</strong>
                <span>{days[active].total} submissions</span>
                <span style={{ color: '#34d399' }}>{days[active].accepted} accepted</span>
              </div>
            )}
          </div>
          <div className="activity-axis" aria-hidden="true">
            {days.map((d, i) => (
              <span key={i}>{i % 2 === DAYS % 2 ? '' : d.date.getDate()}</span>
            ))}
          </div>
        </>
      )}

      <table className="sr-only">
        <caption>Submissions per day</caption>
        <thead><tr><th>Date</th><th>Submissions</th><th>Accepted</th></tr></thead>
        <tbody>
          {days.map((d, i) => (
            <tr key={i}><td>{shortDate(d.date)}</td><td>{d.total}</td><td>{d.accepted}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function barToneClass(label: string): string {
  const key = label.toLowerCase();
  if (key === 'accepted') return ' bar-fill--accepted';
  if (key.includes('time limit') || key.includes('memory limit') || key.includes('pending')) {
    return ' bar-fill--warning';
  }
  if (key.includes('wrong') || key.includes('error')) return ' bar-fill--danger';
  return '';
}

export function BarList({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <div className="bar-list">
      <h3 className="bar-list-title">{title}</h3>
      {rows.length === 0 ? (
        <p className="chart-empty chart-empty--small">{empty}</p>
      ) : (
        <ul>
          {rows.map(([label, n]) => (
            <li key={label} aria-label={`${label}: ${n}`}>
              <span className="bar-label">{label}</span>
              <span className="bar-track">
                <span className={`bar-fill${barToneClass(label)}`} style={{ width: `${(n / max) * 100}%` }}>
                  <span className="bar-value">{n}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DashboardCharts({ submissions }: { submissions: ChartSubmission[] }) {
  const results = useMemo(
    () => countBy(submissions.map(s => STATUS_LABELS[s.status] || s.status.replace(/_/g, ' ').toLowerCase())),
    [submissions],
  );
  const languages = useMemo(
    () => countBy(submissions.map(s => s.languageName || 'Unknown')).slice(0, 5),
    [submissions],
  );

  return (
    <div className="charts-grid">
      <ActivityChart submissions={submissions} />
      <section className="dashboard-section chart-card">
        <BarList title="Results" rows={results} empty="Your results will appear here." />
        <BarList title="Languages" rows={languages} empty="Languages you use will appear here." />
      </section>
    </div>
  );
}
