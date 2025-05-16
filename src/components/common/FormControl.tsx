import { ReactNode } from 'react';

interface FormControlProps {
  label?: ReactNode;
  error?: string;
  children: ReactNode;
}

export function FormControl({ label, error, children }: FormControlProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-white/90">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-400/90">{error}</p>
      )}
    </div>
  );
} 