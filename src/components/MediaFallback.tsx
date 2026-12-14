import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";

interface MediaFallbackProps {
  error?: boolean;
  label?: string;
  className?: string;
}

const MediaFallback = forwardRef<HTMLDivElement, MediaFallbackProps>(
  function MediaFallback({ error = false, label, className }, ref) {
    if (error) {
      return (
        <div
          ref={ref}
          className={twMerge(
            "bg-grey text-secondaryText flex items-center justify-center p-4 text-center text-sm",
            className,
          )}
        >
          {label}
        </div>
      );
    }

    return (
      <div ref={ref} className={twMerge("bg-grey animate-pulse", className)} />
    );
  },
);

export default MediaFallback;
