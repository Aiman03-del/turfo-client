// ============================================================
// UI primitive: Slot — lets a component pass its props/className
// to its single child (used by Button asChild with <Link>).
// Tiny local version of the Radix Slot idea, no extra dependency.
// ============================================================
import { Children, cloneElement, forwardRef, isValidElement } from "react";

const Slot = forwardRef(function Slot({ children, ...props }, ref) {
  if (!isValidElement(children)) return null;
  const child = Children.only(children);
  return cloneElement(child, {
    ...props,
    ...child.props,
    ref,
    className: [props.className, child.props.className].filter(Boolean).join(" "),
    onClick: (event) => {
      child.props.onClick?.(event);
      props.onClick?.(event);
    },
  });
});

export { Slot };
