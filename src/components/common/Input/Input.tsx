import { forwardRef } from "react";
import { FormControl } from "../FormControl";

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
            bg-white text-gray-900 placeholder-gray-400
            border rounded-xl
            focus:outline-none focus:ring-2 focus:ring-[#b191fa] focus:border-[#b191fa]
            transition-all duration-200
            ${error ? "border-red-500 focus:ring-red-500" : "border-gray-300"}
            ${className}
          `}
          {...props}
        />
      </FormControl>
    );
  }
);

Input.displayName = "Input";
