const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  destructive: 'btn-destructive',
};

export function Button({
  children,
  variant = 'primary',
  size = 'default',
  className = '',
  ...props
}) {
  const sizeClass =
    size === 'sm' ? 'h-8 px-3 text-xs' : size === 'lg' ? 'h-11 px-8 text-base' : 'h-9 px-4 text-sm';
  return (
    <button
      type={props.type ?? 'button'}
      className={`${variants[variant] || variants.primary} ${sizeClass} rounded-md ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
