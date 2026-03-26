import { PlayCircle } from "lucide-react";
import { Link, useLocation } from "react-router";

import { cn } from "../../components/ui/utils";
import { useCurrentAccess } from "../../lib/accessPolicy";
import {
  getPageWalkthroughLauncher,
  usePageWalkthroughLaunchersEnabled,
} from "./pageWalkthroughLaunchers";

export function PageWalkthroughLauncher({ isShiftedForGenie }: { isShiftedForGenie: boolean }) {
  const currentAccess = useCurrentAccess();
  const location = useLocation();
  const actorEmail = currentAccess?.actor.actorEmail ?? "";
  const walkthroughLaunchers = usePageWalkthroughLaunchersEnabled(actorEmail);
  const launcher = getPageWalkthroughLauncher(location.pathname);

  if (!walkthroughLaunchers.enabled || !launcher) {
    return null;
  }

  return (
    <div className={cn("pointer-events-none absolute right-6 top-4 z-20", isShiftedForGenie && "xl:right-8")}>
      <Link
        to={launcher.href}
        data-testid="page-walkthrough-launcher"
        title={launcher.buttonTitle}
        aria-label={`${launcher.buttonTitle}. Opens ${launcher.walkthroughTitle}.`}
        className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[color:var(--brand-border)] bg-white/95 text-[color:var(--brand-primary)] shadow-sm backdrop-blur transition-colors hover:border-[color:var(--brand-border)] hover:bg-[color:var(--brand-page-alt)]"
      >
        <PlayCircle className="h-5 w-5" />
        <span className="sr-only">{launcher.buttonTitle}</span>
      </Link>
    </div>
  );
}