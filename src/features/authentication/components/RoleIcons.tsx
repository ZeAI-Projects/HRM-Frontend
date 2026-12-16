import type { SVGProps } from "react";

/**
 * Icons traced 1:1 from the "demo account selection" design.
 * Every role icon is drawn on a 46x46 canvas (the lilac circle is a CSS background),
 * and uses currentColor so the colour is controlled from CSS.
 */
type IconProps = SVGProps<SVGSVGElement>;

const roleIconBase: IconProps = {
  width: 46,
  height: 46,
  viewBox: "0 0 46 46",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

export function EmployeeIcon(props: IconProps) {
  return (
    <svg {...roleIconBase} {...props}>
      <g transform="translate(-509 -275)" strokeWidth={2}>
        <path d="M517 317C519 309 525 305 532 305C539 305 545 309 547 317M532 287C529.878 287 527.843 287.843 526.343 289.343C524.843 290.843 524 292.878 524 295C524 297.122 524.843 299.157 526.343 300.657C527.843 302.157 529.878 303 532 303C534.122 303 536.157 302.157 537.657 300.657C539.157 299.157 540 297.122 540 295C540 292.878 539.157 290.843 537.657 289.343C536.157 287.843 534.122 287 532 287Z" />
      </g>
    </svg>
  );
}

export function TeamLeadIcon(props: IconProps) {
  return (
    <svg {...roleIconBase} {...props}>
      <g transform="translate(-875 -275)">
        <circle cx={892} cy={293} r={5} strokeWidth={1.8} />
        <circle cx={905} cy={295} r={4} strokeWidth={1.6} />
        <path
          d="M883 313C884 306 888 302 893 302C898 302 902 306 903 313M901 305C906 305 909 308 910 313"
          strokeWidth={1.8}
        />
      </g>
    </svg>
  );
}

export function HrExecutiveIcon(props: IconProps) {
  return (
    <svg {...roleIconBase} {...props}>
      <g transform="translate(-509 -438)">
        <path
          d="M526 456H538M526 461H538M526 466H534M522 450H542V472H522V450Z"
          strokeWidth={1.7}
        />
      </g>
    </svg>
  );
}

export function HrManagerIcon(props: IconProps) {
  return (
    <svg {...roleIconBase} {...props}>
      <g transform="translate(-875 -438)">
        <path
          d="M886 470V457L898 450M898 450L910 457V470M898 450V446M892 470V462H904V470"
          strokeWidth={1.8}
        />
      </g>
    </svg>
  );
}

export function SuperAdminIcon(props: IconProps) {
  return (
    <svg {...roleIconBase} {...props}>
      <g transform="translate(-509 -600)" strokeWidth={1.8}>
        <path d="M532 607L545 612V622C545 631 539 637 532 640C525 637 519 631 519 622V612L532 607Z" />
        <path d="M526 623L530 627L538 618" />
      </g>
    </svg>
  );
}

/* ---------- small UI icons ---------- */

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg
      width={18}
      height={14}
      viewBox="0 0 18 14"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M2 7H16M11 12L16 7L11 2" />
    </svg>
  );
}

/** Plus mark used in the info banner (20px box) */
export function PlusSmallIcon(props: IconProps) {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M7 10H13M10 7V13" />
    </svg>
  );
}

/** Plus mark used in the left panel "One sign-in experience" card (34px box) */
export function PlusLargeIcon(props: IconProps) {
  return (
    <svg
      width={34}
      height={34}
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M10 17H24M17 10V24" />
    </svg>
  );
}

/** Shield + check used in the left panel "Role-based access" card (34px box) */
export function ShieldCheckIcon(props: IconProps) {
  return (
    <svg
      width={34}
      height={34}
      viewBox="0 0 34 34"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
      {...props}
    >
      <path d="M17 6L27 10V18C27 25 22 29 17 31C12 29 7 25 7 18V10L17 6Z" />
      <path d="M13 17L16 20L22 13" />
    </svg>
  );
}
