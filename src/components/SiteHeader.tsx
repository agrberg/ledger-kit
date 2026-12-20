import type { ReactNode } from 'react';

interface SiteHeaderProps {
  heading: string;
  subtitle?: string;
  /** Navigation links and controls, such as a ThemeToggle. */
  children?: ReactNode;
}

export function SiteHeader({ heading, subtitle, children }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__bar">
        <h1 className="site-header__wordmark">{heading}</h1>
        {children && (
          <nav className="site-header__nav" aria-label="Site">
            {children}
          </nav>
        )}
      </div>
      {subtitle && <p className="site-header__subtitle">{subtitle}</p>}
    </header>
  );
}
