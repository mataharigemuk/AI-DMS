import { getInitials, getAvatarColor } from '../../utils/helpers';

export default function Avatar({ user, size = 'md', className = '' }) {
  const sizes = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-base', xl: 'w-16 h-16 text-xl' };
  const sizeClass = sizes[size] || sizes.md;
  const initials = getInitials(user?.name);
  const color = getAvatarColor(user?.name || '');

  if (user?.avatar) {
    return <img src={user.avatar} alt={user.name} className={`${sizeClass} rounded-full object-cover ${className}`} />;
  }

  return (
    <div className={`${sizeClass} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0 ${className}`} style={{ backgroundColor: color }}>
      {initials}
    </div>
  );
}
