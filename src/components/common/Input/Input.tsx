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
            block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm
            placeholder-gray-400
            focus:outline-none focus:ring-blue-500 focus:border-blue-500
            sm:text-sm
            ${error ? 'border-red-500' : ''}
            ${className}
          `}
          {...props}
        />
      </FormControl>
    );
  }
);

Input.displayName = 'Input'; 