const colors = {
  red: 'bg-red-100 text-red-700',
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  purple: 'bg-purple-100 text-purple-700',
  orange: 'bg-orange-100 text-orange-700',
  gray: 'bg-gray-100 text-gray-700',
  primary: 'bg-[#e8472a]/10 text-[#e8472a]',
  secondary: 'bg-[#1a2340]/10 text-[#1a2340]',
  accent: 'bg-[#4ade80]/20 text-green-700',
};

export default function Badge({ children, color = 'primary', className = '', dot = false }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${colors[color]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
