export default function Avatar({ user, size = 'md', showOnline = false, className = '' }) {
  const sizes = { xs: 'w-7 h-7 text-xs', sm: 'w-9 h-9 text-sm', md: 'w-11 h-11 text-base', lg: 'w-14 h-14 text-lg', xl: 'w-20 h-20 text-2xl', '2xl': 'w-28 h-28 text-4xl' };
  const dotSizes = { xs: 'w-2 h-2', sm: 'w-2.5 h-2.5', md: 'w-3 h-3', lg: 'w-3.5 h-3.5', xl: 'w-4 h-4', '2xl': 'w-5 h-5' };
  const avatarUrl = user?.avatar?.url || (typeof user?.avatar === 'string' ? user.avatar : null);

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {avatarUrl ? (
        <img src={avatarUrl} alt={user.name} className={`${sizes[size]} rounded-full object-cover`} />
      ) : (
        <div
          className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white`}
          style={{ backgroundColor: user?.color || '#e8472a' }}
        >
          {user?.initials || user?.name?.charAt(0) || '?'}
        </div>
      )}
      {showOnline && (
        <span className={`absolute bottom-0 right-0 ${dotSizes[size]} rounded-full border-2 border-white ${user?.isOnline ? 'bg-green-400' : 'bg-gray-400'}`} />
      )}
    </div>
  );
}
