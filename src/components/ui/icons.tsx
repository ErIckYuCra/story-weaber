function Svg({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-5 w-5"}
    >
      {children}
    </svg>
  );
}

export function IconX({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

export function IconCheck({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M4 12.5l5 5L20 6.5" />
    </Svg>
  );
}

export function IconTrash({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M4 7h16" />
      <path d="M9 7V4.8c0-.44.36-.8.8-.8h4.4c.44 0 .8.36.8.8V7" />
      <path d="M18 7l-.8 12.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8L6 7" />
      <path d="M10 11v6M14 11v6" />
    </Svg>
  );
}

export function IconNote({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M6 3.5h9l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19V5A1.5 1.5 0 0 1 6.5 3.5Z" />
      <path d="M14.5 3.5V8h4" />
      <path d="M8.5 12h7M8.5 15.5h5" />
    </Svg>
  );
}

export function IconDice({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <circle cx="8.3" cy="8.3" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="8.3" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="8.3" cy="15.7" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="15.7" cy="15.7" r="1.15" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconTarget({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.25" />
      <circle cx="12" cy="12" r="4.75" />
      <circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconClock({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 7.5V12l3.2 2" />
    </Svg>
  );
}

export function IconDownload({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M12 3.5v11.5" />
      <path d="M7.5 10.5l4.5 4.5 4.5-4.5" />
      <path d="M5 17v2.3c0 .66.54 1.2 1.2 1.2h11.6c.66 0 1.2-.54 1.2-1.2V17" />
    </Svg>
  );
}

export function IconUpload({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M12 15V3.5" />
      <path d="M7.5 7.5L12 3l4.5 4.5" />
      <path d="M5 17v2.3c0 .66.54 1.2 1.2 1.2h11.6c.66 0 1.2-.54 1.2-1.2V17" />
    </Svg>
  );
}

export function IconBook({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M12 5.5c-1.4-1-4-1.7-6.3-1.7-.7 0-1.2.55-1.2 1.2v12.4c0 .7.55 1.2 1.2 1.2 2.3 0 4.9.7 6.3 1.9" />
      <path d="M12 5.5c1.4-1 4-1.7 6.3-1.7.7 0 1.2.55 1.2 1.2v12.4c0 .7-.55 1.2-1.2 1.2-2.3 0-4.9.7-6.3 1.9" />
      <path d="M12 5.5v14.8" />
    </Svg>
  );
}

export function IconChevronLeft({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M14.5 5.5L8 12l6.5 6.5" />
    </Svg>
  );
}

export function IconChevronDown({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M5.5 8.5L12 15l6.5-6.5" />
    </Svg>
  );
}

export function IconThread({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="7" cy="7" r="3" />
      <circle cx="17" cy="17" r="3" />
      <path d="M9.2 9.2c2 .3 3.4 1 4.6 2.2 1.2 1.2 1.9 2.6 2.2 4.6" />
    </Svg>
  );
}

export function IconBulb({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.45 1 1.15 1 1.9V16h5v-.2c0-.75.4-1.45 1-1.9A6 6 0 0 0 12 3Z" />
    </Svg>
  );
}

export function IconPencil({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M14.3 4.8l4.9 4.9-10 10-5.6 .7.7-5.6z" />
      <path d="M12.9 6.2l4.9 4.9" />
    </Svg>
  );
}

export function IconLink({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M9.5 14.5l5-5" />
      <path d="M11 6.5l1.2-1.2a3.6 3.6 0 0 1 5 5L16 11.5" />
      <path d="M13 17.5l-1.2 1.2a3.6 3.6 0 0 1-5-5L8 12.5" />
    </Svg>
  );
}

export function IconSun({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="4.25" />
      <path d="M12 3v2.2M12 18.8V21M21 12h-2.2M5.2 12H3M18.4 5.6l-1.55 1.55M7.15 16.85l-1.55 1.55M18.4 18.4l-1.55-1.55M7.15 7.15L5.6 5.6" />
    </Svg>
  );
}

export function IconMoon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" />
    </Svg>
  );
}

export function IconBell({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.5 5.2 1.5 5.7 0 .3-.2.5-.5.5H5c-.3 0-.5-.2-.5-.5 0-.5 1.5-1.7 1.5-5.7Z" />
      <path d="M10 18.5a2 2 0 0 0 4 0" />
    </Svg>
  );
}
