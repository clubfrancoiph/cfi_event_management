import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, PageHeader } from '@/components/ui';
import { EVENT_STATUS_LABEL, swatch } from '@/lib/constants';
import { daysBetween, endOfMonth, formatRange, rangesOverlap, today } from '@/lib/date';
import { percent } from '@/lib/format';
import { useData } from '@/state/dataContext';
import { sortEvents, taskStats } from '@/state/selectors';

type Mode = 'calendar' | 'school';

/** Danh sách 12 tháng của khoảng xem: năm dương lịch (T1–T12) hoặc năm học (T9–T8). */
function monthsOf(year: number, mode: Mode) {
  return Array.from({ length: 12 }, (_, i) => {
    const offset = mode === 'school' ? 8 : 0;
    const m = ((i + offset) % 12) + 1;
    const y = mode === 'school' && m < 9 ? year + 1 : year;
    const key = `${y}-${String(m).padStart(2, '0')}`;
    return { m, y, key, start: `${key}-01`, end: endOfMonth(`${key}-01`) };
  });
}

export function YearPage() {
  const { events, tasks } = useData();
  const [params, setParams] = useSearchParams();
  const t = today();
  const mode: Mode = params.get('kieu') === 'nam-hoc' ? 'school' : 'calendar';
  const currentYear =
    mode === 'school'
      ? Number(t.slice(5, 7)) >= 9
        ? Number(t.slice(0, 4))
        : Number(t.slice(0, 4)) - 1
      : Number(t.slice(0, 4));
  const year = Number(params.get('nam')) || currentYear;
  const months = monthsOf(year, mode);
  const rangeStart = months[0].start;
  const rangeEnd = months[11].end;
  const total = daysBetween(rangeStart, rangeEnd) + 1;

  const yearEvents = useMemo(
    () =>
      sortEvents(events).filter((e) =>
        rangesOverlap(e.start_date, e.end_date, rangeStart, rangeEnd),
      ),
    [events, rangeStart, rangeEnd],
  );

  const monthWidths = months.map((mo) => ((daysBetween(mo.start, mo.end) + 1) / total) * 100);
  const monthLefts = monthWidths.map((_, i) => monthWidths.slice(0, i).reduce((a, b) => a + b, 0));

  const todayPos =
    t >= rangeStart && t <= rangeEnd ? ((daysBetween(rangeStart, t) + 0.5) / total) * 100 : null;

  const setQuery = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const goYear = (y: number) => setQuery({ nam: y === currentYear ? null : String(y) });
  const title = mode === 'school' ? `Năm học ${year}–${year + 1}` : `Năm ${year}`;

  return (
    <div className="page page--wide">
      <PageHeader
        title="Lịch năm"
        subtitle="Các sự kiện trải trên cả năm, để thấy chỗ nào dày, chỗ nào trống và sự kiện nào chồng lên nhau."
        actions={
          <div className="toolbar">
            <div className="segmented" role="tablist" aria-label="Kiểu năm">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'calendar'}
                onClick={() => setQuery({ kieu: null, nam: null })}
              >
                Năm dương lịch
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'school'}
                onClick={() => setQuery({ kieu: 'nam-hoc', nam: null })}
              >
                Năm học
              </button>
            </div>
            <div className="period-nav">
              <button
                type="button"
                className="icon-btn"
                onClick={() => goYear(year - 1)}
                aria-label="Năm trước"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="period-nav__label">{title}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => goYear(year + 1)}
                aria-label="Năm sau"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        }
      />

      {yearEvents.length === 0 ? (
        <EmptyState title={`${title} chưa có sự kiện nào.`}>
          <Link to="/su-kien">Thêm sự kiện</Link>
        </EmptyState>
      ) : (
        <section className="card card--flush">
          <div className="gantt">
            <div className="gantt__row gantt__row--head">
              <div className="gantt__label">Sự kiện</div>
              <div className="gantt__track gantt__months">
                {months.map((mo, i) => (
                  <span key={mo.key} style={{ width: `${monthWidths[i]}%` }}>
                    Th{mo.m}
                  </span>
                ))}
              </div>
            </div>
            {yearEvents.map((e) => {
              const s = swatch(e.color);
              const start = e.start_date < rangeStart ? rangeStart : e.start_date;
              const end = e.end_date > rangeEnd ? rangeEnd : e.end_date;
              const left = (daysBetween(rangeStart, start) / total) * 100;
              const width = Math.max(((daysBetween(start, end) + 1) / total) * 100, 0.6);
              const st = taskStats(tasks.filter((x) => x.event_id === e.id));
              return (
                <div key={e.id} className="gantt__row">
                  <div className="gantt__label">
                    <Link to={`/su-kien/${e.id}`}>{e.name}</Link>
                    <span className="small muted">{formatRange(e.start_date, e.end_date)}</span>
                  </div>
                  <div className="gantt__track">
                    {monthWidths.map((w, i) => (
                      <span
                        key={i}
                        className="gantt__grid"
                        style={{
                          left: `${monthLefts[i]}%`,
                          width: `${w}%`,
                        }}
                      />
                    ))}
                    {todayPos !== null && (
                      <span className="gantt__today" style={{ left: `${todayPos}%` }} />
                    )}
                    <Link
                      to={`/su-kien/${e.id}`}
                      className={`gantt__bar${e.status === 'cancelled' ? ' is-cancelled' : ''}`}
                      style={{ left: `${left}%`, width: `${width}%`, background: s.solid }}
                      title={`${e.name}: ${formatRange(e.start_date, e.end_date)} · ${EVENT_STATUS_LABEL[e.status]} · ${percent(st.done, st.total)}% việc xong`}
                    >
                      <span className="sr-only">{e.name}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          {todayPos !== null && <p className="gantt__legend small muted">Vạch đứt là hôm nay.</p>}
        </section>
      )}

      <div className="month-cards">
        {months.map((mo) => {
          const list = yearEvents.filter((e) =>
            rangesOverlap(e.start_date, e.end_date, mo.start, mo.end),
          );
          return (
            <section
              key={mo.key}
              className={`month-card${t.startsWith(mo.key) ? ' month-card--current' : ''}`}
            >
              <h3>
                Tháng {mo.m}
                {mode === 'school' && <span className="muted small"> / {mo.y}</span>}
              </h3>
              {list.length === 0 ? (
                <p className="muted small">Trống</p>
              ) : (
                <ul>
                  {list.map((e) => (
                    <li key={e.id}>
                      <span className="dot" style={{ background: swatch(e.color).solid }} />
                      <span className="month-card__event">
                        <Link to={`/su-kien/${e.id}`}>{e.name}</Link>
                        <span className="small muted">{formatRange(e.start_date, e.end_date)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
