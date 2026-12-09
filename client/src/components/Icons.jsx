// Crisp Phosphor-style 1.5px stroke SVG icons (no emojis)

export function SvgIcon({ children, size = 18, className = "", ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 17V7l8 6 8-6v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 17l4-3m12 3l-4-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
      />
    </svg>
  );
}

export function DashboardIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </SvgIcon>
  );
}

export function TransactionsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M7 16V4m0 0L3 8m4-4l4 4" />
      <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
    </SvgIcon>
  );
}

export function AnalyticsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 6-7" />
    </SvgIcon>
  );
}

export function BudgetIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M12 7v5l3 3" />
    </SvgIcon>
  );
}

export function InsightsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
    </SvgIcon>
  );
}

export function StatementsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M12 18v-6m-3 3l3-3 3 3" />
    </SvgIcon>
  );
}

export function ReportsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h5" />
    </SvgIcon>
  );
}

export function SettingsIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </SvgIcon>
  );
}

export function LogoutIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </SvgIcon>
  );
}

export function BellIcon({ size = 18 }) {
  return (
    <SvgIcon size={size}>
      <path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 01-3.46 0" />
    </SvgIcon>
  );
}

export function SearchIcon({ size = 16 }) {
  return (
    <SvgIcon size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </SvgIcon>
  );
}

export function PlusIcon({ size = 16 }) {
  return (
    <SvgIcon size={size}>
      <path d="M12 5v14M5 12h14" />
    </SvgIcon>
  );
}

export function EditIcon({ size = 14 }) {
  return (
    <SvgIcon size={size}>
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </SvgIcon>
  );
}

export function TrashIcon({ size = 14 }) {
  return (
    <SvgIcon size={size}>
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" />
      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    </SvgIcon>
  );
}

export function ArrowUpRightIcon({ size = 15 }) {
  return (
    <SvgIcon size={size}>
      <path d="M7 17L17 7M7 7h10v10" />
    </SvgIcon>
  );
}

export function LockIcon({ size = 16 }) {
  return (
    <SvgIcon size={size}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </SvgIcon>
  );
}

export function CheckIcon({ size = 15 }) {
  return (
    <SvgIcon size={size}>
      <path d="M20 6L9 17l-5-5" />
    </SvgIcon>
  );
}

export function AlertIcon({ size = 15 }) {
  return (
    <SvgIcon size={size}>
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </SvgIcon>
  );
}

export function CategoryIcon({ kind, size = 16 }) {
  switch (kind) {
    case "food":
      return (
        <SvgIcon size={size}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
          <path d="M7 2v20M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </SvgIcon>
      );
    case "travel":
      return (
        <SvgIcon size={size}>
          <path d="M5 17H3a1 1 0 01-1-1v-4l2-5h11l3 5h2a1 1 0 011 1v3a1 1 0 01-1 1h-2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </SvgIcon>
      );
    case "shopping":
      return (
        <SvgIcon size={size}>
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <path d="M3 6h18M16 10a4 4 0 01-8 0" />
        </SvgIcon>
      );
    case "utilities":
      return (
        <SvgIcon size={size}>
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </SvgIcon>
      );
    case "entertainment":
      return (
        <SvgIcon size={size}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M10 9l5 3-5 3V9z" />
        </SvgIcon>
      );
    case "health":
      return (
        <SvgIcon size={size}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </SvgIcon>
      );
    case "finance":
      return (
        <SvgIcon size={size}>
          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
        </SvgIcon>
      );
    case "investment":
      return (
        <SvgIcon size={size}>
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </SvgIcon>
      );
    case "income":
      return (
        <SvgIcon size={size}>
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M6 12h.01M18 12h.01" />
        </SvgIcon>
      );
    case "review":
      return <AlertIcon size={size} />;
    default:
      return (
        <SvgIcon size={size}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
        </SvgIcon>
      );
  }
}
