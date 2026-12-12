import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/ui';

export function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState title="Không tìm thấy trang này.">
        <Link to="/">Về trang tổng quan</Link>
      </EmptyState>
    </div>
  );
}
