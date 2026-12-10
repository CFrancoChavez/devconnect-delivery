import type { ReactNode } from "react";

const widths = {
  md: "max-w-4xl",
  lg: "max-w-5xl",
  xl: "max-w-6xl",
} as const;

type PageContainerProps = {
  children: ReactNode;
  size?: keyof typeof widths;
  className?: string;
};

export function PageContainer({
  children,
  size = "md",
  className = "",
}: PageContainerProps) {
  return (
    <main
      className={`mx-auto min-h-screen w-full ${widths[size]} px-6 py-12 sm:px-8 sm:py-16 ${className}`}
    >
      {children}
    </main>
  );
}
