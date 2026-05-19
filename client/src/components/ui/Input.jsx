import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, icon, rightIcon, className = '', hint, ...props }, ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-semibold text-[#1a2340]">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
        <input
          ref={ref}
          className={`
            w-full px-4 py-3 rounded-xl border-2 bg-white text-[#1a2340] text-sm
            placeholder:text-gray-400 outline-none transition-all duration-200
            ${icon ? 'pl-10' : ''}
            ${rightIcon ? 'pr-10' : ''}
            ${error
              ? 'border-red-400 focus:border-red-500'
              : 'border-gray-200 focus:border-[#e8472a]'}
            ${className}
          `}
          {...props}
        />
        {rightIcon && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{rightIcon}</span>}
      </div>
      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
});

export default Input;
