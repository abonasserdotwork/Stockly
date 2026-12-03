export default function Card({ as: Component = "div", className = "", children, ...props }) {
  return (
    <Component
      className={`rounded-xl border border-border bg-surface/85 shadow-card backdrop-blur-sm ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
