/**
 * Breadcrumbs: src > app > components > BrandLockup
 * Purpose: Render the approved AmeriHealth Caritas lockup alongside the RRLMS product identity.
 * Public contract: Exports the shared shell/support branding component used across the app.
 */
import companyLogo from "../assets/brand/amerihealth-caritas-logo-tagline.png";
import videoDemoLogo from "../assets/brand/video-demo-generic-logo.svg";
import { APP_BRAND, BRAND_CSS_VARS, isVideoDemoBrandEnabled } from "../lib/brand";
import { cn } from "./ui/utils";

type BrandLockupProps = {
  className?: string;
  context?: "light" | "dark";
  compact?: boolean;
  align?: "left" | "center";
  productLabel?: string | null;
  productName?: string | null;
};

export function BrandLockup({
  className,
  context = "light",
  compact = false,
  align = "left",
  productLabel = APP_BRAND.internalLabel,
  productName = APP_BRAND.productName,
}: BrandLockupProps) {
  const isDarkContext = context === "dark";
  const isVideoDemoBrand = isVideoDemoBrandEnabled();
  const activeLogo = isVideoDemoBrand ? videoDemoLogo : companyLogo;
  const activeLogoAlt = isVideoDemoBrand ? "RRLMS demo logo" : APP_BRAND.logoAlt;

  return (
    <div
      style={BRAND_CSS_VARS}
      className={cn(
        "flex min-w-0 gap-4",
        compact ? "items-center" : "items-start",
        align === "center" ? "justify-center text-center" : "text-left",
        className,
      )}
    >
      <div
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-[20px] bg-white",
          compact ? "px-3 py-2" : "px-4 py-3",
          isDarkContext
            ? "ring-1 ring-white/12 shadow-[0_16px_36px_rgba(6,18,48,0.28)]"
            : "ring-1 ring-[color:var(--brand-border)] shadow-sm",
        )}
      >
        <img
          src={activeLogo}
          alt={activeLogoAlt}
          className={cn("w-auto object-contain", compact ? "h-11" : "h-14 sm:h-16")}
        />
      </div>

      {(productLabel || productName) && (
        <div className={cn("min-w-0", compact ? "space-y-0.5" : "space-y-1")}>
          {productLabel ? (
            <p
              className={cn(
                "text-xs font-semibold uppercase tracking-[0.22em]",
                isDarkContext ? "text-white/72" : "text-[color:var(--brand-muted)]",
              )}
            >
              {productLabel}
            </p>
          ) : null}
          {productName ? (
            <p
              className={cn(
                "min-w-0 max-w-2xl font-semibold tracking-tight",
                compact ? "text-sm leading-5 sm:text-base" : "text-xl leading-tight sm:text-2xl",
                isDarkContext ? "text-white" : "text-[color:var(--brand-ink)]",
              )}
            >
              {productName}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
