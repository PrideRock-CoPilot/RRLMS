/**
 * Breadcrumbs: src > app > components > layout > HelpGuideDialog
 * Purpose: Render the in-app documentation center used by the shell help guide entry point.
 * Public contract: Exports the help guide dialog that surfaces manuals, walkthroughs, technical references, and a narrated demo.
 */
import { CircleHelp } from "lucide-react";

import { HelpGuideCenter } from "../../features/help-guide/HelpGuideCenter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

type HelpGuideDialogProps = {
  actorRole: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function HelpGuideDialog({
  actorRole,
  open,
  onOpenChange,
}: HelpGuideDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[min(96vw,92rem)] max-w-none overflow-hidden border border-[color:var(--brand-border)] bg-white p-0 text-gray-900 dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] sm:max-w-none">
        <div className="border-b border-[color:var(--brand-border)] bg-[linear-gradient(135deg,var(--brand-page-alt)_0%,var(--brand-surface)_100%)] px-6 py-6 dark:border-[color:var(--dark-border)] dark:bg-[linear-gradient(135deg,var(--dark-bg-deep)_0%,var(--dark-bg)_100%)]">
          <DialogHeader className="text-left">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[var(--primary)] shadow-sm dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                <CircleHelp className="h-5 w-5" />
              </div>
              <div className="inline-flex rounded-full border border-[color:var(--brand-border)] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[color:var(--brand-primary-dark)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
                {actorRole} workspace
              </div>
            </div>
            <DialogTitle className="text-2xl">Help Guide</DialogTitle>
            <DialogDescription className="max-w-3xl text-sm leading-6 text-gray-600 dark:text-[color:var(--dark-text-secondary)]">
              Use this panel to open manuals, walkthroughs, technical references, and a narrated dummy-data demo without leaving the shell.
            </DialogDescription>
          </DialogHeader>
        </div>
        <HelpGuideCenter actorRole={actorRole} onNavigate={() => onOpenChange(false)} surface="dialog" />
      </DialogContent>
    </Dialog>
  );
}
