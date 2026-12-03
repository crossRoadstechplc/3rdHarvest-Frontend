import { cn } from "@/lib/utils";

export function SectionHeader({
  title,
  children,
  align = "left",
  dark = false,
  className,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <h2
        className={cn(
          "text-4xl font-semibold leading-[1.08] md:text-5xl",
          dark ? "text-white" : "text-forest",
        )}
      >
        {title}
      </h2>
      {children && (
        <p className={cn("mt-6 text-lg leading-relaxed", dark ? "text-white/70" : "text-muted-foreground")}>
          {children}
        </p>
      )}
    </div>
  );
}
