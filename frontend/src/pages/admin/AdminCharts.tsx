import { useMemo, useState } from 'react';
import { BarList, countBy, niceMax } from '../../components/dashboard/DashboardCharts';
import { LeaderboardEntry } from '../../services/battleService';

type Status = 'PENDING' | 'APPROVED' | 'REJECTED';
interface Dated {
  createdAt: string;
}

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
      if (at >= weeks[i].from) {
        weeks[i][key]++;
        return;
      }
    }
  };
  problems.forEach((p) => place(p.createdAt, 'problems'));
  applications.forEach((a) => place(a.createdAt, 'applications'));
  return weeks;
}

export function WeeklyIntake({
  problems,
  applications,
}: {
  problems: Dated[];
  applications: Dated[];
}) {
  const weeks = useMemo(() => perWeek(problems, applications), [problems, applications]);
  const [active, setActive] = useState<number | null>(null);
  const totals = weeks.map((w) => w.problems + w.applications);
  const total = totals.reduce((a, b) => a + b, 0);
  const max = niceMax(Math.max(...totals, 1));
  const range = `${shortDate(weeks[0].from)} – ${shortDate(new Date())}`;

  // SVG trend line coordinates in a 600x180 viewBox
  const trendPoints = weeks
    .map((_, i) => {
      const x = ((i + 0.5) / WEEKS) * 600;
      const y = 180 - (totals[i] / max) * 160 - 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section className="adm-panel adm-chart adm-span-2">
      <div className="adm-chart-head">
        <div>
          <p className="adm-eyebrow">Intake Telemetry</p>
          <h2 className="adm-chart-title">Weekly Submissions &amp; Applications</h2>
          <p className="adm-chart-sub">
            {range} · {total} total submissions
          </p>
        </div>
        <ul className="adm-legend">
          <li>
            <span className="adm-swatch adm-series-1" />
            Problems
          </li>
          <li>
            <span className="adm-swatch adm-series-2" />
            Applications
          </li>
        </ul>
      </div>

      {total === 0 ? (
        <p className="adm-empty">No new problems or applications in the last {WEEKS} weeks.</p>
      ) : (
        <>
          <div className="adm-plot" onMouseLeave={() => setActive(null)}>
            {[0, Math.round(max / 2), max]
              .filter((v, idx, arr) => arr.indexOf(v) === idx)
              .map((t) => (
                <div key={t} className="adm-gridline" style={{ bottom: `${(t / max) * 100}%` }}>
                  <span>{t}</span>
                </div>
              ))}

            {/* Overlaid SVG vector trend line */}
            <svg
              className="adm-trend-svg"
              viewBox="0 0 600 180"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polyline
                fill="none"
                stroke="#09090b"
                strokeOpacity="0.35"
                strokeWidth="1.75"
                strokeDasharray="4 4"
                points={trendPoints}
              />
            </svg>

            <div className="adm-cols">
              {weeks.map((w, i) => (
                <div
                  key={i}
                  className={`adm-col ${active === i ? 'is-active' : ''}`}
                  tabIndex={0}
                  aria-label={`Week of ${shortDate(w.from)}: ${count(
                    w.problems,
                    'problem'
                  )}, ${count(w.applications, 'application')}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                >
                  <div className="adm-stack" style={{ height: `${(totals[i] / max) * 100}%` }}>
                    {w.applications > 0 && (
                      <span
                        className="adm-seg adm-series-2"
                        style={{ flexGrow: w.applications }}
                      />
                    )}
                    {w.problems > 0 && (
                      <span className="adm-seg adm-series-1" style={{ flexGrow: w.problems }} />
                    )}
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
                  bottom: `clamp(4px, calc(${(totals[active] / max) * 100}% - 28px), calc(100% - 76px))`,
                }}
              >
                <strong>Week of {shortDate(weeks[active].from)}</strong>
                <span>
                  <i className="adm-swatch adm-series-1" />
                  {count(weeks[active].problems, 'problem')}
                </span>
                <span>
                  <i className="adm-swatch adm-series-2" />
                  {count(weeks[active].applications, 'application')}
                </span>
              </div>
            )}
          </div>
          <div className="adm-axis" aria-hidden="true">
            {weeks.map((w, i) => (
              <span key={i}>{i % 3 === 0 ? shortDate(w.from) : ''}</span>
            ))}
          </div>
        </>
      )}

      <table className="adm-sr-only">
        <caption>New problems and applications per week</caption>
        <thead>
          <tr>
            <th>Week of</th>
            <th>Problems</th>
            <th>Applications</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              <td>{shortDate(w.from)}</td>
              <td>{w.problems}</td>
              <td>{w.applications}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** SVG Monochrome Area & Vector Curve Graph for Top Player Battle Scores */
export function ScoreTelemetryGraph({ leaderboard }: { leaderboard: LeaderboardEntry[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const top = leaderboard.slice(0, 10);
  const maxScore = niceMax(Math.max(...top.map((u) => u.score), 50));

  const width = 560;
  const height = 190;
  const padX = 24;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = top.map((entry, idx) => {
    const x =
      top.length === 1
        ? width / 2
        : padX + (idx / (top.length - 1)) * innerW;
    const y = padY + innerH - (entry.score / maxScore) * innerH;
    return { x, y, entry };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(
          1
        )} ${height - padY} Z`
      : '';

  return (
    <section className="adm-panel adm-chart adm-span-2">
      <div className="adm-chart-head">
        <div>
          <p className="adm-eyebrow">Arena Curve</p>
          <h2 className="adm-chart-title">Top Competitor Score Vector</h2>
          <p className="adm-chart-sub">
            {top.length > 0
              ? `Top ${top.length} ranked players · Peak ${top[0]?.score ?? 0} pts`
              : 'Battle score distribution across ranked players'}
          </p>
        </div>
        {hovered !== null && coords[hovered] && (
          <div className="adm-inline-readout">
            <strong>@{coords[hovered].entry.username}</strong> · {coords[hovered].entry.score} pts (
            {coords[hovered].entry.wins}W/{coords[hovered].entry.losses}L)
          </div>
        )}
      </div>

      {top.length === 0 ? (
        <p className="adm-empty">No ranked battle scores recorded yet.</p>
      ) : (
        <div className="adm-svg-wrap" onMouseLeave={() => setHovered(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="adm-vector-chart"
            role="img"
            aria-label="Top competitor score vector chart"
          >
            <defs>
              <linearGradient id="admMonoArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09090b" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#09090b" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal reference gridlines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = padY + innerH * (1 - ratio);
              const val = Math.round(maxScore * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#e4e4e7"
                    strokeDasharray={ratio === 0 ? undefined : '4 4'}
                    strokeWidth="1"
                  />
                  <text
                    x={padX - 6}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#52525b"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {areaPath && <path d={areaPath} fill="url(#admMonoArea)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#09090b"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {coords.map((c, idx) => {
              const isActive = hovered === idx;
              return (
                <g
                  key={c.entry.userId}
                  className="adm-vector-node"
                  tabIndex={0}
                  onMouseEnter={() => setHovered(idx)}
                  onFocus={() => setHovered(idx)}
                  onBlur={() => setHovered(null)}
                  aria-label={`#${c.entry.rank} ${c.entry.username}: ${c.entry.score} points`}
                >
                  {isActive && (
                    <line
                      x1={c.x}
                      y1={padY}
                      x2={c.x}
                      y2={height - padY}
                      stroke="#09090b"
                      strokeDasharray="2 3"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isActive ? 6 : 4}
                    fill={isActive ? '#09090b' : '#ffffff'}
                    stroke="#09090b"
                    strokeWidth="2"
                  />
                  <text
                    x={c.x}
                    y={height - 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fill="#3f3f46"
                  >
                    #{c.entry.rank}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}

const STATUS: { key: Status; label: string; icon: string }[] = [
  { key: 'APPROVED', label: 'Approved', icon: 'fa-check' },
  { key: 'PENDING', label: 'Pending', icon: 'fa-hourglass-half' },
  { key: 'REJECTED', label: 'Rejected', icon: 'fa-xmark' },
];

function StatusSplit({ title, items }: { title: string; items: { status: Status }[] }) {
  const parts = STATUS.map((s) => ({
    ...s,
    n: items.filter((i) => i.status === s.key).length,
  }));
  const total = items.length;
  const approvedPct = total > 0 ? Math.round((parts[0].n / total) * 100) : 0;

  return (
    <div className="adm-split">
      <div className="adm-split-head">
        <h3>{title}</h3>
        <span>
          {total} total · {approvedPct}% approved
        </span>
      </div>
      {total === 0 ? (
        <p className="adm-empty adm-empty--small">None yet.</p>
      ) : (
        <div
          className="adm-split-bar"
          role="img"
          aria-label={`${title}: ${parts.map((p) => `${p.n} ${p.label.toLowerCase()}`).join(', ')}`}
        >
          {parts
            .filter((p) => p.n > 0)
            .map((p) => (
              <span
                key={p.key}
                className={`adm-split-part adm-status-${p.key.toLowerCase()}`}
                style={{ flexGrow: p.n }}
                title={`${p.label}: ${p.n} (${Math.round((p.n / total) * 100)}%)`}
              >
                {p.n / total >= 0.14 && p.n}
              </span>
            ))}
        </div>
      )}
    </div>
  );
}

export function ReviewOutcomes({
  problems,
  applications,
}: {
  problems: { status: Status }[];
  applications: { status: Status }[];
}) {
  return (
    <section className="adm-panel adm-chart">
      <p className="adm-eyebrow">Pipeline</p>
      <h2 className="adm-chart-title">Review Outcomes</h2>
      <StatusSplit title="Problems" items={problems} />
      <StatusSplit title="Applications" items={applications} />
      <ul className="adm-legend adm-legend--status">
        {STATUS.map((s) => (
          <li key={s.key}>
            <span className={`adm-swatch adm-swatch--${s.key.toLowerCase()}`} />
            {s.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProblemMix({
  problems,
}: {
  problems: { difficulty: string; creatorUsername?: string }[];
}) {
  const difficulty = (['EASY', 'MEDIUM', 'HARD'] as const).map(
    (d) =>
      [
        d[0] + d.slice(1).toLowerCase(),
        problems.filter((p) => p.difficulty === d).length,
      ] as [string, number]
  );
  const authors = useMemo(
    () => countBy(problems.map((p) => p.creatorUsername || 'System')).slice(0, 5),
    [problems]
  );
  return (
    <section className="adm-panel adm-chart adm-bars">
      <p className="adm-eyebrow">Catalog Mix</p>
      <BarList
        title="Problems by Difficulty"
        rows={problems.length ? difficulty : []}
        empty="No problems yet."
      />
      <BarList title="Top Problem Authors" rows={authors} empty="No authors yet." />
    </section>
  );
}
