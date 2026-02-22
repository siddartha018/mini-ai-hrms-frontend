const variants = {
  default: 'badge-default',
  success: 'badge-success',
  warning: 'badge-warning',
  destructive: 'badge-destructive',
};

export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
