import { Link } from 'react-router-dom';
import { TaskItem } from '@/components/TaskItem';
import { EmptyState, ProgressBar, Stat } from '@/components/ui';
import { swatch } from '@/lib/constants';
import { formatMoney, percent } from '@/lib/format';
import type { ClubEvent } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { budgetSummary, sortTasks, statsByDepartment, taskStats } from '@/state/selectors';

export function ProgressTab({ event }: { event: ClubEvent }) {
  const { tasks, departments, budget_items } = useData();
  const eventTasks = tasks.filter((t) => t.event_id === event.id);
  const st = taskStats(eventTasks);
  const deptStats = statsByDepartment(eventTasks, departments).filter((d) => d.total > 0);
  const unassigned = eventTasks.filter((t) => t.department_ids.length === 0 && t.status !== 'done');
  const budget = budgetSummary(budget_items.filter((b) => b.event_id === event.id));
  const next = sortTasks(eventTasks.filter((x) => x.status !== 'done')).slice(0, 6);
  const overallPct = percent(st.done, st.total);
  const base = `/su-kien/${event.id}`;

  if (eventTasks.length === 0 && budget.itemCount === 0) {
    return (
      <EmptyState title="Sự kiện này chưa có công việc nào.">
        Bắt đầu bằng việc <Link to={`${base}/cong-viec`}>thêm công việc</Link> và giao cho các ban.
      </EmptyState>
    );
  }

  return (
    <div className="stack">
      <div className="stat-row">
        <Stat
          label="Hoàn thành"
          value={`${overallPct}%`}
          note={`${st.done} trên ${st.total} việc`}
        />
        <Stat label="Đang làm" value={st.doing} />
        <Stat label="Chưa làm" value={st.todo} />
        <Stat label="Trễ hạn" value={st.overdue} tone={st.overdue ? 'danger' : 'success'} />
      </div>

      <section className="card">
        <div className="card__header">
          <h2>Tiến độ chung</h2>
          <span className="small muted">{st.total - st.done} việc còn lại</span>
        </div>
        <div className="stacked-bar" aria-label="Tỷ lệ trạng thái công việc">
          {st.total > 0 && (
            <>
              <span
                className="stacked-bar__done"
                style={{ flexGrow: st.done }}
                title={`Xong: ${st.done}`}
              />
              <span
                className="stacked-bar__doing"
                style={{ flexGrow: st.doing }}
                title={`Đang làm: ${st.doing}`}
              />
              <span
                className="stacked-bar__todo"
                style={{ flexGrow: st.todo }}
                title={`Chưa làm: ${st.todo}`}
              />
            </>
          )}
        </div>
        <div className="legend small">
          <span>
            <i className="legend__done" /> Xong {st.done}
          </span>
          <span>
            <i className="legend__doing" /> Đang làm {st.doing}
          </span>
          <span>
            <i className="legend__todo" /> Chưa làm {st.todo}
          </span>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card__header">
            <h2>Theo ban</h2>
          </div>
          {deptStats.length === 0 ? (
            <p className="muted">Chưa có việc nào được giao cho ban.</p>
          ) : (
            <ul className="dept-progress">
              {deptStats.map((d) => (
                <li key={d.department.id}>
                  <span className="dept-progress__head">
                    <span className="dept-name">
                      <span
                        className="dot"
                        style={{ background: swatch(d.department.color).solid }}
                      />
                      {d.department.name}
                    </span>
                    <span className="small">
                      còn <strong>{d.total - d.done}</strong>/{d.total}
                      {d.overdue > 0 && <span className="text-danger"> · {d.overdue} trễ</span>}
                    </span>
                  </span>
                  <ProgressBar value={percent(d.done, d.total)} tone="success" />
                </li>
              ))}
              {unassigned.length > 0 && (
                <li className="muted small">{unassigned.length} việc chưa giao cho ban nào.</li>
              )}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h2>Việc sắp đến hạn</h2>
            <Link to={`${base}/cong-viec`} className="small">
              Tất cả công việc
            </Link>
          </div>
          {next.length === 0 ? (
            <p className="muted">Mọi việc đã xong.</p>
          ) : (
            <div className="task-list">
              {next.map((task) => (
                <TaskItem key={task.id} task={task} showEvent={false} compact />
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card__header">
          <h2>Kinh phí</h2>
          <Link to={`${base}/kinh-phi`} className="small">
            Mở bảng dự trù
          </Link>
        </div>
        {budget.itemCount === 0 ? (
          <p className="muted">Chưa lập dự trù kinh phí.</p>
        ) : (
          <div className="stat-row stat-row--plain">
            <Stat
              label="Tổng dự trù"
              value={formatMoney(budget.total)}
              note={`${budget.itemCount} khoản`}
            />
            <Stat
              label="Đã mua"
              value={formatMoney(budget.bought)}
              note={`${budget.boughtCount}/${budget.itemCount} khoản`}
            />
            <Stat label="Đã tạm ứng" value={formatMoney(budget.advanced)} />
            <Stat label="Đã giải ngân" value={formatMoney(budget.disbursed)} />
          </div>
        )}
      </section>
    </div>
  );
}
