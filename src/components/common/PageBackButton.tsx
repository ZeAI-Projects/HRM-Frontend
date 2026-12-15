import type { MouseEventHandler } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "@/assets/icons";
import "./PageBackButton.css";

type PageBackButtonProps = {
  ariaLabel?: string;
  className?: string;
} & (
  | { to: string; onClick?: never }
  | { to?: never; onClick: MouseEventHandler<HTMLButtonElement> }
);

export function PageBackButton({
  to,
  onClick,
  ariaLabel = "Go back",
  className = "",
}: PageBackButtonProps) {
  const classes = `page-back-button ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} aria-label={ariaLabel}>
        <ArrowLeftIcon />
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <ArrowLeftIcon />
    </button>
  );
}
