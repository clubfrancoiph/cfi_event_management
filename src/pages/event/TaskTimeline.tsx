import { Check } from 'lucide-react';
import { useMemo, type CSSProperties } from 'react';
import { swatch, TASK_STATUS_LABEL } from '@/lib/constants';
import { addDays, daysBetween, formatShortDate, parseISODate, today } from '@/lib/date';
import type { ClubEvent, Department, Task } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { sortDepartments, taskProgress, type SubtaskCount } from '@/state/selectors';
import { useSubtaskIndex } from '@/state/useSubtaskIndex';
import { useTaskEditor } from '@/state/taskEditorContext';

interface Props {
  event: ClubEvent;
  tasks: Task[];
}

interface Placed {
  task: Task;
  start: string;
  end: string;
  startIdx: number;
  len: number;
  labelInside: boolean;
  lane: number;
}

/** Thanh ngắn hơn chừng này (rem) thì ghi tên việc ra bên phải thanh. */
const MIN_INSIDE_REM = 9;
/** Chỗ dành cho tên việc ghi bên ngoài thanh khi xếp làn (rem). */
const OUTSIDE_LABEL_REM = 12;

function dayWidthRem(span: number) {
  if (span <= 21) return 3;
  if (span <= 45) return 2.25;
  if (span <= 90) return 1.4;
  return 0.8;
}

/** Xếp các thanh vào ít làn nhất mà không chồng lên nhau (kể cả phần chữ ghi ngoài). */
function packLanes(items: Omit<Placed, 'lane'>[], dayW: number): Placed[] {
  const laneEnds: number[] = [];
  return [...items]
    .sort((a, b) => a.startIdx - b.startIdx || b.len - a.len)
    .map((item) => {
      const occupied = item.labelInside ? item.len : item.len + Math.ceil(OUTSIDE_LABEL_REM / dayW);
      let lane = laneEnds.findIndex((end) => end <= item.startIdx);
      if (lane < 0) {
        lane = laneEnds.length;
        laneEnds.push(0);
      }
      laneEnds[lane] = item.startIdx + occupied;
      return { ...item, lane };
    });
}

/**
 * Timeline công việc của một sự kiện, chia theo ban (giống roadmap).
 * Mỗi thanh: tên việc, số việc con đã xong (5/10) và vạch tiến độ.
 */
export function TaskTimeline({ event, tasks }: Props) {
  const { departments } = useData();
  const editor = useTaskEditor();
  const subs = useSubtaskIndex();
  const t = today();

  const layout = useMemo(() => {
    const dated = tasks
      .filter((x) => x.start_date || x.due_date)
      .map((task) => {
        let start = (task.start_date ?? task.due_date) as string;
        let end = (task.due_date ?? task.start_date) as string;
        if (end < start) [start, end] = [end, start];
        return { task, start, end };
      });
    if (dated.length === 0) return null;

    let lo = dated.reduce((m, d) => (d.start < m ? d.start : m), event.start_date);
    const hi = dated.reduce((m, d) => (d.end > m ? d.end : m), event.end_date);
    // Kéo khung về hôm nay nếu hôm nay ở gần, để luôn thấy vạch "Hôm nay".
    if (t < lo && t >= addDays(lo, -14)) lo = t;
    const rangeStart = addDays(lo, -1);
    const rangeEnd = addDays(hi, 1);
    const span = daysBetween(rangeStart, rangeEnd) + 1;
    const dayW = dayWidthRem(span);

    const toItem = (d: (typeof dated)[number]) => {
      const len = daysBetween(d.start, d.end) + 1;
      return {
        ...d,
        startIdx: daysBetween(rangeStart, d.start),
        len,
        labelInside: len * dayW >= MIN_INSIDE_REM,
      };
    };

    const groups: { key: string; dept?: Department; items: Placed[] }[] = [];
    for (const dept of sortDepartments(departments)) {
      const mine = dated.filter((d) => d.task.department_ids.includes(dept.id));
      if (mine.length)
        groups.push({ key: dept.id, dept, items: packLanes(mine.map(toItem), dayW) });
    }
    const none = dated.filter((d) => d.task.department_ids.length === 0);
    if (none.length) groups.push({ key: 'none', items: packLanes(none.map(toItem), dayW) });

    // Vạch chia: từng ngày khi đủ rộng, không thì từng thứ Hai.
    const daily = dayW >= 1.4;
    const ticks: { idx: number; label: string; month?: string }[] = [];
    for (let i = 0; i < span; i++) {
      const d = addDays(rangeStart, i);
      const date = parseISODate(d);
      const isMonday = date.getDay() === 1;
      if (daily || isMonday) {
        ticks.push({
          idx: i,
          label: daily ? String(date.getDate()) : formatShortDate(d),
          month:
            daily && (date.getDate() === 1 || i === 0) ? `Tháng ${date.getMonth() + 1}` : undefined,
        });
      }
    }

    return {
      rangeStart,
      span,
      dayW,
      daily,
      groups,
      ticks,
      undated: tasks.length - dated.length,
    };
  }, [tasks, departments, event.start_date, event.end_date, t]);

  if (!layout) {
    return (
      <p className="muted small gt-empty">
        Chưa có công việc nào có ngày bắt đầu hoặc hạn chót, nên timeline còn trống. Đặt ngày cho
        công việc để chúng hiện ở đây.
      </p>
    );
  }

  const { rangeStart, span, dayW, daily, groups, ticks, undated } = layout;
  const pct = (idx: number) => (idx / span) * 100;
  const todayIdx = daysBetween(rangeStart, t);
  const showToday = todayIdx >= 0 && todayIdx < span;
  const evStart = daysBetween(rangeStart, event.start_date);
  const evLen = daysBetween(event.start_date, event.end_date) + 1;

  return (
    <div className="gt">
      <div className="gt__scroll">
        <div className="gt__inner" style={{ width: `max(100%, ${span * dayW}rem)` }}>
          {/* Lớp nền: vạch chia, ngày diễn ra sự kiện, hôm nay */}
          <div className="gt__bg" aria-hidden="true">
            {ticks.map((tk) => (
              <span key={tk.idx} className="gt__gridline" style={{ left: `${pct(tk.idx)}%` }} />
            ))}
            <span
              className="gt__event-band"
              style={{ left: `${pct(evStart)}%`, width: `${pct(evLen)}%` }}
            />
            {showToday && (
              <span className="gt__today" style={{ left: `${pct(todayIdx + 0.5)}%` }} />
            )}
          </div>

          <div className={`gt__axis${daily ? ' gt__axis--daily' : ''}`}>
            {ticks.map((tk) => (
              <span
                key={tk.idx}
                className="gt__tick"
                style={{ left: `${pct(tk.idx)}%`, width: daily ? `${pct(1)}%` : undefined }}
              >
                {tk.month && <span className="gt__month">{tk.month}</span>}
                {tk.label}
              </span>
            ))}
            <span
              className="gt__event-label"
              style={{ left: `${pct(evStart)}%`, width: `${pct(evLen)}%` }}
            >
              Sự kiện
            </span>
            {showToday && (
              <span className="gt__today-pill" style={{ left: `${pct(todayIdx + 0.5)}%` }}>
                Hôm nay
              </span>
            )}
          </div>

          {groups.map((g) => {
            const s = swatch(g.dept?.color ?? 'slate');
            const lanes = Math.max(...g.items.map((i) => i.lane)) + 1;
            return (
              <section key={g.key} className="gt__group">
                <h4 className="gt__group-title">
                  <span className="dot" style={{ background: s.solid }} />
                  {g.dept?.name ?? 'Chưa giao ban'}
                  <span className="muted small">{g.items.length} việc</span>
                </h4>
                <div className="gt__lanes" style={{ height: `${lanes * 2.5}rem` }}>
                  {g.items.map((item) => (
                    <TimelineBar
                      key={item.task.id}
                      item={item}
                      count={subs.get(item.task.id)}
                      left={pct(item.startIdx)}
                      width={pct(item.len)}
                      color={s}
                      onOpen={() => editor.openTask(item.task)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      <p className="gt__legend small muted">
        Thanh đậm: đang làm. Thanh nhạt: chưa làm. Có dấu tích: đã xong. Số như 3/5 là việc con đã
        xong. Vùng tô là ngày diễn ra sự kiện.
        {undated > 0 && ` ${undated} việc chưa có ngày nên không hiện trên timeline.`}
      </p>
    </div>
  );
}

function TimelineBar({
  item,
  count,
  left,
  width,
  color,
  onOpen,
}: {
  item: Placed;
  count?: SubtaskCount;
  left: number;
  width: number;
  color: ReturnType<typeof swatch>;
  onOpen(): void;
}) {
  const { task } = item;
  const progress = taskProgress(task, count);
  const label = (
    <>
      <span className="gt__bar-title">{task.title}</span>
      {count && count.total > 0 ? (
        <span className="gt__count">
          {count.done}/{count.total}
        </span>
      ) : task.status === 'done' ? (
        <span className="gt__count">
          <Check size={12} strokeWidth={3} aria-label="Đã xong" />
        </span>
      ) : null}
    </>
  );

  return (
    <button
      type="button"
      className={`gt__bar gt__bar--${task.status}${item.labelInside ? '' : ' gt__bar--short'}`}
      style={
        {
          left: `${left}%`,
          width: `${width}%`,
          top: `${item.lane * 2.5 + 0.3}rem`,
          '--c-solid': color.solid,
          '--c-soft': color.soft,
          '--c-ink': color.ink,
        } as CSSProperties
      }
      onClick={onOpen}
      title={`${task.title} · ${formatShortDate(item.start)} – ${formatShortDate(item.end)} · ${TASK_STATUS_LABEL[task.status]}`}
    >
      {item.labelInside ? label : <span className="gt__outside">{label}</span>}
      {progress !== null && (
        <span className="gt__progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      )}
    </button>
  );
}
