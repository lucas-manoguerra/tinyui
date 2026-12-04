/** Shared Tailwind utility tokens. Complete class strings remain statically detectable by Tailwind. */
export const colors = {
  text: {
    primary: "text-slate-950",
    secondary: "text-slate-600",
    muted: "text-slate-500",
    subtle: "text-slate-400",
    inverse: "text-white",
  },
  surface: {
    default: "bg-white",
    subtle: "bg-slate-50",
    muted: "bg-slate-100",
    strong: "bg-slate-900",
  },
  border: {
    default: "border-slate-200",
    strong: "border-slate-300",
    subtle: "border-slate-100",
  },
  feedback: {
    danger: "text-red-700",
    dangerSurface: "bg-red-600",
    dangerBorder: "border-red-500",
    success: "text-emerald-700",
    successSurface: "bg-emerald-600",
    warning: "text-amber-950",
    warningSurface: "bg-amber-100",
  },
} as const;

export const typography = {
  body: "text-sm",
  bodySmall: "text-xs",
  label: "text-sm font-medium leading-none",
  control: "text-sm",
  heading: "text-lg font-semibold leading-none tracking-tight",
} as const;

export const radii = {
  control: "rounded-md",
  surface: "rounded-xl",
  pill: "rounded-full",
} as const;
export const spacing = {
  controlX: "px-3",
  controlY: "py-2",
  card: "p-6",
  cardContentTop: "pt-0",
} as const;
export const shadows = { control: "shadow-sm", surface: "shadow-sm" } as const;

export const interaction = {
  transition: "transition-colors",
  focus:
    "outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
  focusControl:
    "outline-none focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200",
  disabled: "disabled:cursor-not-allowed disabled:opacity-50",
  disabledButton: "disabled:pointer-events-none disabled:opacity-50",
} as const;

export const componentStyles = {
  control:
    "flex w-full min-w-0 rounded-md border border-slate-300 bg-white text-base shadow-sm transition-colors outline-none placeholder:text-slate-400 focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50",
  invalidControl:
    "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100",
  checkbox:
    "size-4 shrink-0 rounded border border-slate-300 accent-slate-900 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  card: "rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm",
} as const;
