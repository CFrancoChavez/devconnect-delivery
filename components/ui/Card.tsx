import type { ComponentPropsWithoutRef, ElementType } from "react";

type CardProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

export function Card<T extends ElementType = "section">({
  as,
  className = "",
  ...props
}: CardProps<T>) {
  const Component = as ?? "section";
  return (
    <Component
      className={`rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8 ${className}`}
      {...props}
    />
  );
}
