"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Goes to the home page; does nothing when you are already on it. */
export function HomeLink({
  children,
  className,
  onNavigate,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  onNavigate?: () => void;
  "aria-label"?: string;
}) {
  const pathname = usePathname();
  const here = pathname === "/";
  return (
    <Link
      href="/"
      className={className}
      aria-current={here ? "page" : undefined}
      onClick={(e) => {
        if (here) e.preventDefault();
        onNavigate?.();
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
