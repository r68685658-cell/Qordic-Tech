import { Link } from "react-router-dom";

const variants = {
  primary:
    "border-transparent bg-cta-gradient text-cta-ink hover:-translate-y-0.5",
  secondary:
    "border-line bg-surface text-ink hover:border-violet hover:bg-surface-soft",
  // The blue brand gradient, for places where an amber button would compete with nearby CTAs.
  brand:
    "border-transparent bg-brand-gradient text-white shadow-card hover:-translate-y-0.5 hover:shadow-lift",
  quiet:
    "border-transparent bg-transparent text-ink hover:bg-surface-soft",
};

const sizes = {
  default: "min-h-11 px-5 py-2.5 text-sm",
  small: "min-h-11 px-4 py-2 text-sm",
};

// Magnetic pull: on a mouse, the button drifts a few pixels toward the pointer and its
// label drifts a little further, which reads as depth. Uses the independent `translate`
// CSS property (via --mx/--my) so it never fights the hover `transform`.
function pullTowardPointer(event) {
  if (event.pointerType !== "mouse") return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  event.currentTarget.style.setProperty("--mx", `${(x * 10).toFixed(2)}px`);
  event.currentTarget.style.setProperty("--my", `${(y * 8).toFixed(2)}px`);
  event.currentTarget.style.setProperty("--bx", `${((x + 0.5) * 100).toFixed(1)}%`);
}

function releasePointer(event) {
  event.currentTarget.style.setProperty("--mx", "0px");
  event.currentTarget.style.setProperty("--my", "0px");
}

export function Button({
  to,
  href,
  variant = "primary",
  size = "default",
  className = "",
  type = "button",
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}) {
  const props = {
    ...rest,
    onPointerMove: (event) => {
      pullTowardPointer(event);
      onPointerMove?.(event);
    },
    onPointerLeave: (event) => {
      releasePointer(event);
      onPointerLeave?.(event);
    },
  };
  const classes = [
    "premium-button inline-flex items-center justify-center gap-2 rounded-full border font-bold leading-tight transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-50 motion-reduce:transform-none motion-reduce:transition-none",
    variants[variant],
    sizes[size],
    className,
  ].join(" ");

  if (to) {
    return (
      <Link className={classes} to={to} {...props}>
        <span className="button-content">{children}</span>
      </Link>
    );
  }

  if (href) {
    return (
      <a className={classes} href={href} {...props}>
        <span className="button-content">{children}</span>
      </a>
    );
  }

  return (
    <button className={classes} type={type} {...props}>
      <span className="button-content">{children}</span>
    </button>
  );
}
