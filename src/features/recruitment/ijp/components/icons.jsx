const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const ArrowLeftIcon = (p) => (<svg {...base} {...p}><path d="M19 12H5M11 18l-6-6 6-6" /></svg>);
export const SearchIcon = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>);
export const FilterIcon = (p) => (<svg {...base} {...p}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const CloseIcon = (p) => (<svg {...base} {...p}><path d="M18 6L6 18M6 6l12 12" /></svg>);
export const CalendarIcon = (p) => (<svg {...base} {...p}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>);
export const ChevronDownIcon = (p) => (<svg {...base} {...p}><path d="M6 9l6 6 6-6" /></svg>);
export const SortIcon = ({ dir, ...p }) => (
  <svg {...base} width="14" height="14" {...p}>
    <path d="M8 9l4-4 4 4" opacity={dir === 'desc' ? 0.3 : 1} />
    <path d="M8 15l4 4 4-4" opacity={dir === 'asc' ? 0.3 : 1} />
  </svg>
);
export const UploadIcon = (p) => (<svg {...base} width="26" height="26" {...p}><path d="M12 19V5M5 12l7-7 7 7" /></svg>);
export const CheckIcon = (p) => (<svg {...base} {...p}><path d="M5 12l5 5L20 7" /></svg>);
export const FirstIcon = (p) => (<svg {...base} {...p}><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" /></svg>);
export const PrevIcon = (p) => (<svg {...base} {...p}><path d="M15 6l-6 6 6 6" /></svg>);
export const NextIcon = (p) => (<svg {...base} {...p}><path d="M9 6l6 6-6 6" /></svg>);
export const LastIcon = (p) => (<svg {...base} {...p}><path d="M13 17l5-5-5-5M6 17l5-5-5-5" /></svg>);
export const PlusIcon = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const EditIcon = (p) => (<svg {...base} {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" /></svg>);
export const TrashIcon = (p) => (<svg {...base} {...p}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" /></svg>);
