import { Link } from "@tanstack/react-router";

import logoLight from "@/assets/logo-light.png";
import logoDark from "@/assets/logo-dark.png";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  imgClassName?: string;
  /** Render as a link to home (default) or a plain image. */
  asLink?: boolean;
};

/**
 * Theme-aware ExploreJO logo.
 * Both variants are rendered and toggled with CSS so the correct one
 * shows instantly when the `dark` class on <html> changes.
 */
export function Logo({ className, imgClassName, asLink = true }: LogoProps) {
  const img = (
    <>
      <img
        src={logoLight}
        alt="ExploreJO"
        className={cn("h-[28px] w-auto translate-y-[2.5px] object-contain dark:hidden", imgClassName)}
      />
      <img
        src={logoDark}
        alt="ExploreJO"
        className={cn("hidden h-[28px] w-auto translate-y-[2.5px] object-contain dark:block", imgClassName)}
      />
    </>
  );

  if (!asLink) return <span className={cn("inline-flex items-center", className)}>{img}</span>;

  return (
    <Link to="/" className={cn("flex items-center gap-2", className)}>
      {img}
      <span className="sr-only">ExploreJO</span>
    </Link>
  );
}
