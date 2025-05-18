import { forwardRef, ReactNode } from "react";
import { FormControl } from "../common/FormControl";
import { FiChevronDown } from "react-icons/fi";

interface RoleSelectorProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  label?: ReactNode;
}

export const RoleSelector = forwardRef<HTMLSelectElement, RoleSelectorProps>(
  ({ error, label = 'Sign up as', ...props }, ref) => {
    return (
      <FormControl label={label} error={error}>
        <div className="relative mt-1">
          <select
            ref={ref}
            className={
              `block w-full pl-4 pr-12 py-3 bg-white/10 border border-white/15 rounded-xl text-white font-medium
              focus:outline-none focus:ring-2 focus:ring-[#b191fa] focus:border-transparent
              transition-all duration-200 backdrop-blur-md appearance-none
              hover:bg-white/15
              ${error ? 'border-red-500/50 focus:ring-red-500/50' : ''}`
            }
            defaultValue=""
            {...props}
          >
            <option value="" disabled className="bg-[#18192b] text-[#b3b6d4]">Select your role</option>
            <option value="job_seeker" className="bg-[#18192b] text-white hover:bg-[#23244a]">Job Seeker</option>
            <option value="vendor" className="bg-[#18192b] text-white hover:bg-[#23244a]">Vendor</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
            <FiChevronDown className="h-5 w-5 text-white/50" />
          </div>
        </div>
      </FormControl>
    );
  }
);

RoleSelector.displayName = "RoleSelector";
