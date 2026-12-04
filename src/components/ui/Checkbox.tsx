"use client";

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`group flex items-center gap-2.5 text-sm text-stone-700 dark:text-stone-200 select-none ${
        disabled ? "opacity-50" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-2 transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-600 peer-focus-visible:ring-offset-1 ${
          checked
            ? "border-orange-700 bg-orange-700"
            : "border-stone-300 dark:border-stone-600 bg-stone-50 dark:bg-stone-900 group-hover:border-stone-400 dark:group-hover:border-stone-500"
        }`}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-2.5 w-2.5 transition-all duration-150 ${
            checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
          }`}
        >
          <path d="M3.5 8.2l2.8 2.8 6.2-6.5" />
        </svg>
      </span>
      {label}
    </label>
  );
}
