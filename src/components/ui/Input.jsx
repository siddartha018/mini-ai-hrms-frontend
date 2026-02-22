export function Input({ className = '', ...props }) {
  return <input className={`input-base ${className}`} {...props} />;
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`input-base min-h-[80px] py-2 resize-y ${className}`}
      {...props}
    />
  );
}
