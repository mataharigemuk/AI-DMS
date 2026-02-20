import clsx from 'clsx';
import { getStatusBadgeClass, getStatusLabel, getRoleBadgeColor, getRoleLabel } from '../../utils/helpers';

export function StatusBadge({ status }) {
  return (
    <span className={clsx('badge', getStatusBadgeClass(status))}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 flex-shrink-0" />
      {getStatusLabel(status)}
    </span>
  );
}

export function ColorBadge({ label, color, small = false }) {
  return (
    <span
      className={clsx('inline-flex items-center gap-1 rounded-full font-medium', small ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs')}
      style={{ backgroundColor: `${color}20`, color: color, border: `1px solid ${color}40` }}
    >
      {label}
    </span>
  );
}

export function RoleBadge({ role }) {
  return (
    <span className={clsx('badge', getRoleBadgeColor(role))}>
      {getRoleLabel(role)}
    </span>
  );
}
