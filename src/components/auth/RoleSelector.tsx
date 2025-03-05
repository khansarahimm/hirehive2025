import { forwardRef } from "react";
import { FormControl } from "../common/FormControl";

interface RoleSelectorProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const RoleSelector = forwardRef<HTMLSelectElement, RoleSelectorProps>(
  ({ error, ...props }, ref) => {
    return (
      <FormControl label="I want to join as" error={error}>
        <select
          ref={ref}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          defaultValue=""
          {...props}
        >
          <option value="" disabled>
            Select your role
          </option>
          <option value="job_seeker">Job Seeker</option>
          <option value="vendor">Vendor</option>
        </select>
      </FormControl>
    );
  }
);

RoleSelector.displayName = "RoleSelector";
