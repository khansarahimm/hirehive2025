import { forwardRef } from 'react';
import { FormControl } from '../FormControl';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <FormControl label={label} error={error}>
        <input
          ref={ref}
          className={`
            block w-full px-4 py-3 
            bg-white/5 border border-white/10 rounded-xl
            text-white placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-[#b191fa] focus:border-transparent
            transition-all duration-200
            backdrop-blur-sm
            ${error ? 'border-red-500/50 focus:ring-red-500/50' : ''}
            ${className}
          `}
          {...props}
        />
      </FormControl>
    );
  }
);

Input.displayName = 'Input'; 