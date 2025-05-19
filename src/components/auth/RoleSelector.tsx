import { forwardRef, ReactNode } from "react";
import { FormControl } from "../common/FormControl";
import { FiChevronDown } from "react-icons/fi";

interface RoleSelectorProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  label?: ReactNode;
}

export const RoleSelector = forwardRef<HTMLSelectElement, RoleSelectorProps>(
  ({ error, label = "Sign up as", ...props }, ref) => {
    return (
      <FormControl label={label} error={error}>
        <div className="relative mt-1">
          <select
            ref={ref}
            className={`block w-full pl-4 pr-12 py-3 bg-white border rounded-xl text-gray-900 font-medium
              focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400
              transition-all duration-200 appearance-none
              ${error ? "border-red-500" : "border-gray-300"}`}
            defaultValue=""
            {...props}
          >
            <option value="" disabled>
              Select your role
            </option>
            <option value="job_seeker">Job Seeker</option>
            <option value="vendor">Vendor</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
            <FiChevronDown className="h-5 w-5 text-gray-500" />
          </div>
        </div>
      </FormControl>
    );
  }
);

RoleSelector.displayName = "RoleSelector";
