const base = {
  width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
};
const icon = (children) => (props) => <svg {...base} {...props}>{children}</svg>;

// Same glyphs as the IJP module's row actions / create button.
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" strokeWidth="2" />);
export const EditIcon = icon(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" /></>);
export const TrashIcon = icon(<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />);
export const CloseIcon = icon(<path d="M18 6L6 18M6 6l12 12" />);
export const CheckIcon = icon(<path d="M5 12l5 5L20 7" strokeWidth="2.5" />);
export const CalendarIcon = icon(<><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4M16 2v4M3 10h18M8 15h3" /></>);
export const DocumentCheckIcon = icon(<><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h6" /><path d="M14 3l5 5v3M9 12h6M9 16h3" /><path d="M15 19l2.2 2.2L21 17.5" stroke="#16a34a" /></>);
export const FilterLinesIcon = icon(<path d="M3 6h18M6.5 12h11M10 18h4" strokeWidth="2" />);

// editor toolbar
export const LinkIcon = icon(<><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></>);
export const QuoteIcon = icon(<path d="M4 8h5v5H6.5c0 1.5.8 2.5 2.5 3M13 8h5v5h-2.5c0 1.5.8 2.5 2.5 3" />);
export const CodeIcon = icon(<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />);
export const ImageIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-9 9" /></>);
export const IndentIcon = icon(<path d="M3 6h18M11 10h10M11 14h10M3 18h18M3 9l3 3-3 3" />);
export const OutdentIcon = icon(<path d="M3 6h18M11 10h10M11 14h10M3 18h18M6 9l-3 3 3 3" />);
export const BulletsIcon = icon(<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" strokeWidth="2.2" />);
export const NumbersIcon = icon(<path d="M10 6h11M10 12h11M10 18h11M4 5l1.5-1v4M3.5 13.5c.5-1 2.5-1 2.5.3 0 1-2.5 2-2.5 2.7h2.7" />);
export const AlignLeftIcon = icon(<path d="M3 6h18M3 10h12M3 14h18M3 18h12" />);
export const AlignCenterIcon = icon(<path d="M3 6h18M6 10h12M3 14h18M6 18h12" />);
export const AlignRightIcon = icon(<path d="M3 6h18M9 10h12M3 14h18M9 18h12" />);
export const AlignJustifyIcon = icon(<path d="M3 6h18M3 10h18M3 14h18M3 18h18" />);
export const UndoIcon = icon(<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3" />);
export const RedoIcon = icon(<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3" />);
