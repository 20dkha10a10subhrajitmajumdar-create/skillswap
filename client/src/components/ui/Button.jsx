import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-[#e8472a] hover:bg-[#c93d22] text-white shadow-lg shadow-[#e8472a]/25',
  secondary: 'bg-[#1a2340] hover:bg-[#2d3a5e] text-white',
  outline: 'border-2 border-[#1a2340] text-[#1a2340] hover:bg-[#1a2340] hover:text-white',
  ghost: 'text-[#1a2340] hover:bg-[#1a2340]/10',
  danger: 'bg-red-500 hover:bg-red-600 text-white',
  success: 'bg-green-500 hover:bg-green-600 text-white',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
  xl: 'px-9 py-4 text-lg',
};

export default function Button({
  children, variant = 'primary', size = 'md', className = '',
  loading = false, icon, fullWidth = false, ...props
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.02 }}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold rounded-full
        transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}
      `}
      {...props}
      disabled={loading || props.disabled}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      ) : icon ? (
        <span className="flex items-center gap-2">{icon}{children}</span>
      ) : children}
    </motion.button>
  );
}
