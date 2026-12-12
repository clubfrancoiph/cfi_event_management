import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Modal } from '@/components/Modal';
import { ConfirmContext, type ConfirmOptions } from './confirmContext';

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <Modal
          title={options.title}
          onClose={() => close(false)}
          size="sm"
          footer={
            <>
              <button type="button" className="btn btn--ghost" onClick={() => close(false)}>
                Thôi
              </button>
              <button
                type="button"
                className={options.danger ? 'btn btn--danger' : 'btn btn--primary'}
                onClick={() => close(true)}
                autoFocus
              >
                {options.confirmLabel ?? 'Đồng ý'}
              </button>
            </>
          }
        >
          {options.message && <p className="muted">{options.message}</p>}
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
