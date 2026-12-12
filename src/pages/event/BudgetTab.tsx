import { Download, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { CellInput } from '@/components/CellInput';
import { EmptyState, Stat } from '@/components/ui';
import { DISBURSEMENT_STATUS_LABEL, PURCHASE_STATUS_LABEL } from '@/lib/constants';
import { downloadCsv, slugify } from '@/lib/csv';
import { formatDate } from '@/lib/date';
import { formatMoney, formatNumber, parseNumberInput } from '@/lib/format';
import type {
  BudgetCategory,
  BudgetItem,
  ClubEvent,
  DisbursementStatus,
  PurchaseStatus,
} from '@/lib/types';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';
import { budgetSummary, itemAmount } from '@/state/selectors';

const byOrder = <T extends { sort_order: number; created_at: string }>(a: T, b: T) =>
  a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at);

export function BudgetTab({ event }: { event: ClubEvent }) {
  const { budget_categories, budget_items, create, update, remove } = useData();
  const confirm = useConfirm();
  const [newCategory, setNewCategory] = useState('');

  const categories = useMemo(
    () => budget_categories.filter((c) => c.event_id === event.id).sort(byOrder),
    [budget_categories, event.id],
  );
  const items = useMemo(
    () => budget_items.filter((i) => i.event_id === event.id).sort(byOrder),
    [budget_items, event.id],
  );
  const summary = budgetSummary(items);

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await create('budget_categories', {
      event_id: event.id,
      name: newCategory.trim(),
      sort_order: (categories[categories.length - 1]?.sort_order ?? 0) + 1,
    });
    setNewCategory('');
  };

  const addItem = async (category: BudgetCategory) => {
    const last = items.filter((i) => i.category_id === category.id).pop();
    await create('budget_items', {
      event_id: event.id,
      category_id: category.id,
      sort_order: (last?.sort_order ?? 0) + 1,
    });
  };

  const deleteCategory = async (category: BudgetCategory) => {
    const count = items.filter((i) => i.category_id === category.id).length;
    const ok = await confirm({
      title: `Xóa mục "${category.name}"?`,
      message: count ? `${count} khoản trong mục này cũng sẽ bị xóa.` : undefined,
      confirmLabel: 'Xóa mục',
      danger: true,
    });
    if (ok) await remove('budget_categories', category.id);
  };

  const deleteItem = async (item: BudgetItem) => {
    if (item.name || item.unit_price) {
      const ok = await confirm({
        title: 'Xóa khoản này?',
        message: item.name || undefined,
        confirmLabel: 'Xóa',
        danger: true,
      });
      if (!ok) return;
    }
    await remove('budget_items', item.id);
  };

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      [
        'Mục',
        'Đồ cần mua',
        'Số lượng',
        'Đơn vị',
        'Đơn giá',
        'Thành tiền',
        'Người mua',
        'Ngày mua dự kiến',
        'Tình trạng mua',
        'Giải ngân',
        'Ghi chú',
      ],
    ];
    for (const c of categories) {
      for (const i of items.filter((x) => x.category_id === c.id)) {
        rows.push([
          c.name,
          i.name,
          i.quantity,
          i.unit,
          i.unit_price,
          itemAmount(i),
          i.buyer,
          formatDate(i.planned_date),
          PURCHASE_STATUS_LABEL[i.purchase_status],
          DISBURSEMENT_STATUS_LABEL[i.disbursement_status],
          i.note,
        ]);
      }
    }
    rows.push(['Tổng cộng', '', '', '', '', summary.total, '', '', '', '', '']);
    downloadCsv(`du-tru-${slugify(event.name)}.csv`, rows);
  };

  return (
    <div className="stack">
      <div className="stat-row">
        <Stat
          label="Tổng dự trù"
          value={formatMoney(summary.total)}
          note={`${summary.itemCount} khoản`}
        />
        <Stat
          label="Đã mua"
          value={formatMoney(summary.bought)}
          note={`${summary.boughtCount}/${summary.itemCount} khoản`}
        />
        <Stat label="Đã tạm ứng" value={formatMoney(summary.advanced)} />
        <Stat
          label="Đã giải ngân"
          value={formatMoney(summary.disbursed)}
          note={`còn ${formatMoney(summary.total - summary.disbursed)}`}
        />
      </div>

      <div className="toolbar">
        <p className="muted small">
          Đơn giá gõ số bình thường (ví dụ 150000 hoặc 150.000). Thành tiền tự tính.
        </p>
        <div className="toolbar__end">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={exportCsv}
            disabled={!items.length}
          >
            <Download size={15} /> Xuất CSV
          </button>
        </div>
      </div>

      {categories.length === 0 && (
        <EmptyState title="Chưa có mục chi nào.">
          Tạo mục lớn trước (ví dụ: Trang trí, Ăn uống, In ấn), rồi thêm từng món cần mua.
        </EmptyState>
      )}

      {categories.map((category) => {
        const catItems = items.filter((i) => i.category_id === category.id);
        const subtotal = catItems.reduce((s, i) => s + itemAmount(i), 0);
        return (
          <section key={category.id} className="card card--flush budget-cat">
            <div className="budget-cat__header">
              <CellInput
                className="budget-cat__name"
                value={category.name}
                onCommit={(v) =>
                  v.trim() && update('budget_categories', category.id, { name: v.trim() })
                }
                aria-label="Tên mục"
              />
              <span className="budget-cat__total">{formatMoney(subtotal)}</span>
              <button
                type="button"
                className="icon-btn icon-btn--sm"
                onClick={() => deleteCategory(category)}
                aria-label={`Xóa mục ${category.name}`}
                title="Xóa mục"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div className="table-wrap">
              <table className="table table--edit table--budget">
                <thead>
                  <tr>
                    <th style={{ minWidth: '12rem' }}>Đồ cần mua</th>
                    <th className="num" style={{ width: '5rem' }}>
                      SL
                    </th>
                    <th style={{ width: '6rem' }}>Đơn vị</th>
                    <th className="num" style={{ width: '9.5rem' }}>
                      Đơn giá
                    </th>
                    <th className="num" style={{ width: '9rem' }}>
                      Thành tiền
                    </th>
                    <th style={{ width: '8rem' }}>Người mua</th>
                    <th style={{ width: '9.5rem' }}>Ngày mua dự kiến</th>
                    <th style={{ width: '9rem' }}>Tình trạng mua</th>
                    <th style={{ width: '10.5rem' }}>Giải ngân</th>
                    <th style={{ minWidth: '12rem' }}>Ghi chú</th>
                    <th style={{ width: '2.75rem' }} aria-label="Thao tác" />
                  </tr>
                </thead>
                <tbody>
                  {catItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <CellInput
                          value={item.name}
                          placeholder="Tên món"
                          onCommit={(v) => update('budget_items', item.id, { name: v })}
                          aria-label="Đồ cần mua"
                        />
                      </td>
                      <td>
                        <CellInput
                          className="num"
                          inputMode="decimal"
                          value={formatNumber(item.quantity)}
                          onCommit={(v) =>
                            update('budget_items', item.id, { quantity: parseNumberInput(v) })
                          }
                          aria-label="Số lượng"
                        />
                      </td>
                      <td>
                        <CellInput
                          value={item.unit}
                          placeholder="cái"
                          onCommit={(v) => update('budget_items', item.id, { unit: v })}
                          aria-label="Đơn vị"
                        />
                      </td>
                      <td>
                        <CellInput
                          className="num"
                          inputMode="numeric"
                          value={formatNumber(item.unit_price)}
                          onCommit={(v) =>
                            update('budget_items', item.id, { unit_price: parseNumberInput(v) })
                          }
                          aria-label="Đơn giá"
                        />
                      </td>
                      <td className="num budget-amount">{formatMoney(itemAmount(item))}</td>
                      <td>
                        <CellInput
                          value={item.buyer}
                          onCommit={(v) => update('budget_items', item.id, { buyer: v })}
                          aria-label="Người mua"
                        />
                      </td>
                      <td>
                        <CellInput
                          type="date"
                          value={item.planned_date ?? ''}
                          onCommit={(v) =>
                            update('budget_items', item.id, { planned_date: v || null })
                          }
                          aria-label="Ngày mua dự kiến"
                        />
                      </td>
                      <td>
                        <select
                          className={`cell-select pill-${item.purchase_status}`}
                          value={item.purchase_status}
                          onChange={(e) =>
                            update('budget_items', item.id, {
                              purchase_status: e.target.value as PurchaseStatus,
                            })
                          }
                          aria-label="Tình trạng mua"
                        >
                          {(Object.keys(PURCHASE_STATUS_LABEL) as PurchaseStatus[]).map((s) => (
                            <option key={s} value={s}>
                              {PURCHASE_STATUS_LABEL[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          className={`cell-select pill-${item.disbursement_status}`}
                          value={item.disbursement_status}
                          onChange={(e) =>
                            update('budget_items', item.id, {
                              disbursement_status: e.target.value as DisbursementStatus,
                            })
                          }
                          aria-label="Tình trạng giải ngân"
                        >
                          {(Object.keys(DISBURSEMENT_STATUS_LABEL) as DisbursementStatus[]).map(
                            (s) => (
                              <option key={s} value={s}>
                                {DISBURSEMENT_STATUS_LABEL[s]}
                              </option>
                            ),
                          )}
                        </select>
                      </td>
                      <td>
                        <CellInput
                          value={item.note}
                          onCommit={(v) => update('budget_items', item.id, { note: v })}
                          aria-label="Ghi chú"
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => deleteItem(item)}
                          aria-label="Xóa khoản"
                          title="Xóa khoản"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={11}>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => addItem(category)}
                      >
                        <Plus size={15} /> Thêm món
                      </button>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        );
      })}

      <form className="card quick-add quick-add--inline" onSubmit={addCategory}>
        <input
          className="input"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Tên mục lớn mới, ví dụ: In ấn"
          aria-label="Tên mục lớn mới"
        />
        <button type="submit" className="btn btn--primary" disabled={!newCategory.trim()}>
          <Plus size={16} /> Thêm mục
        </button>
      </form>
    </div>
  );
}
