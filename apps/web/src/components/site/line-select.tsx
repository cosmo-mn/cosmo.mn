import { ChevronDown } from "lucide-react";
import { darkInputClass, inputClass } from "@/components/site/form-styles";
import { cn } from "@/lib/utils";

const VARIANT_CLASSES = {
  box: {
    select: cn(inputClass, "pr-11 [&_option]:text-ink"),
    icon: "right-4 text-ink-2",
  },
  dark: {
    select: cn(
      darkInputClass,
      "h-12 pr-11 [&_option]:bg-white [&_option]:text-ink",
    ),
    icon: "right-4 text-night-text",
  },
} as const;

interface LineSelectProps extends React.ComponentProps<"select"> {
  variant?: keyof typeof VARIANT_CLASSES;
}

export function LineSelect({
  variant = "box",
  className,
  children,
  ...props
}: LineSelectProps) {
  const classes = VARIANT_CLASSES[variant];

  return (
    <div className="relative">
      <select
        className={cn(
          classes.select,
          "cursor-pointer appearance-none",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 size-4.5 -translate-y-1/2",
          classes.icon,
        )}
      />
    </div>
  );
}
