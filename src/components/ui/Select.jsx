export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`input-base h-9 py-2 pr-8 appearance-none bg-no-repeat bg-[length:16px] bg-[right_0.5rem_center] ${className}`}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")" }}
      {...props}
    >
      {children}
    </select>
  );
}
