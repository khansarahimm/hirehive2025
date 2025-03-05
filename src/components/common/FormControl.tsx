interface FormControlProps {
  label?: string;
  error?: string;
  children: React.ReactNode;
}

export function FormControl({ label, error, children }: FormControlProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
} 