/**
 * Breadcrumbs: src > app > components > layout > SidebarAccountMenu
 * Purpose: Render the SidebarAccountMenu UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { useState } from "react";
import {

// Section: module implementation

  ChevronsUpDown,
  CircleHelp,
  Monitor,
  MoonStar,
  PlayCircle,
  ShieldCheck,
  SunMedium,
} from "lucide-react";
import { useTheme } from "next-themes";

import { ApiRequestError } from "../../lib/api";
import { BRAND_CSS_VARS } from "../../lib/brand";
import { usePageWalkthroughLaunchersEnabled } from "../../features/help-guide/pageWalkthroughLaunchers";
import {
  acceptUserAgreement,
  fetchCurrentUserAgreements,
} from "../../lib/rrlmsApi";
import type { UserAgreementStatusRecord } from "../../lib/rrlmsModels";
import { HelpGuideDialog } from "./HelpGuideDialog";
import { UserAgreementDialog } from "./UserAgreementDialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { cn } from "../ui/utils";

type SidebarAccountMenuProps = {
  actorEmail: string;
  actorName: string;
  actorRole: string;
  isSidebarCollapsed: boolean;
  onRefreshAccess: () => Promise<void>;
  pendingAgreementCount: number;
};

type ThemePreference = "light" | "dark" | "system";

function getActorInitials(actorName: string) {
  const initials = actorName
    .split(/\s+/)
    .map((part) => part.trim()[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "U";
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiRequestError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unable to load agreement information.";
}

export function SidebarAccountMenu({
  actorEmail,
  actorName,
  actorRole,
  isSidebarCollapsed,
  onRefreshAccess,
  pendingAgreementCount,
}: SidebarAccountMenuProps) {
  const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);
  const [isAgreementDialogOpen, setIsAgreementDialogOpen] = useState(false);
  const [agreements, setAgreements] = useState<UserAgreementStatusRecord[]>([]);
  const [isAgreementLoading, setIsAgreementLoading] = useState(false);
  const [agreementErrorMessage, setAgreementErrorMessage] = useState("");
  const [isAgreementSubmitting, setIsAgreementSubmitting] = useState(false);
  const { theme, setTheme } = useTheme();
  const walkthroughLaunchers = usePageWalkthroughLaunchersEnabled(actorEmail);

  const currentTheme = (theme ?? "system") as ThemePreference;

  async function loadAgreementLibrary() {
    setIsAgreementLoading(true);
    try {
      const nextAgreements = await fetchCurrentUserAgreements();
      setAgreements(nextAgreements);
      setAgreementErrorMessage("");
    } catch (error) {
      setAgreementErrorMessage(getErrorMessage(error));
    } finally {
      setIsAgreementLoading(false);
    }
  }

  async function openAgreementDialog() {
    setIsAgreementDialogOpen(true);
    await loadAgreementLibrary();
  }

  async function handleAcceptAgreement(agreement: UserAgreementStatusRecord) {
    setIsAgreementSubmitting(true);
    try {
      await acceptUserAgreement(agreement.id);
      await Promise.all([loadAgreementLibrary(), onRefreshAccess()]);
    } finally {
      setIsAgreementSubmitting(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            style={BRAND_CSS_VARS}
            type="button"
            data-testid="sidebar-account-trigger"
            title={isSidebarCollapsed ? actorName : undefined}
            className={cn(
              "group flex w-full items-center rounded-2xl border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] text-left text-[color:var(--brand-ink)] shadow-sm transition-colors hover:bg-[color:var(--brand-surface)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text)] dark:hover:bg-[color:var(--dark-hover)]",
              isSidebarCollapsed ? "justify-center px-2 py-3" : "justify-between px-3 py-3",
            )}
          >
            <div
              className={cn(
                "flex min-w-0 items-center gap-3",
                isSidebarCollapsed && "justify-center",
              )}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[color:var(--brand-header-start)] to-[color:var(--brand-primary)] text-sm font-semibold text-white shadow-sm dark:from-[color:var(--brand-primary-dark)] dark:to-[color:var(--brand-primary)]">
                {getActorInitials(actorName)}
              </div>

              {!isSidebarCollapsed ? (
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{actorName}</div>
                  <div className="truncate text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">
                    {actorRole} | {actorEmail}
                  </div>
                </div>
              ) : null}
            </div>

            {!isSidebarCollapsed ? (
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-data-[state=open]:rotate-180 dark:text-[color:var(--dark-text-muted)]" />
            ) : null}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align={isSidebarCollapsed ? "start" : "end"}
          side={isSidebarCollapsed ? "right" : "top"}
          sideOffset={8}
          style={BRAND_CSS_VARS}
          className="w-72 rounded-2xl border border-[color:var(--brand-border)] bg-white p-2 shadow-[0_20px_50px_rgba(15,43,105,0.16)] dark:border-[color:var(--dark-border)] dark:bg-[color:var(--dark-bg)]"
        >
          <DropdownMenuLabel className="px-3 py-2">
            <div className="text-sm font-semibold text-gray-900 dark:text-[color:var(--dark-text)]">
              {actorName}
            </div>
            <div className="truncate text-xs text-gray-500 dark:text-[color:var(--dark-text-muted)]">
              {actorEmail}
            </div>
            <div className="mt-2 inline-flex rounded-full bg-[color:var(--brand-surface)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[color:var(--brand-primary)] dark:bg-[color:var(--dark-bg)] dark:text-[color:var(--dark-text-secondary)]">
              {actorRole}
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-[color:var(--brand-surface)] dark:bg-[color:var(--dark-bg)]" />

          <DropdownMenuItem
            onSelect={() => void openAgreementDialog()}
            className="rounded-xl px-3 py-2 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
          >
            <ShieldCheck className="h-4 w-4 text-[color:var(--brand-primary)]" />
            <span className="flex-1">User Agreement</span>
            {pendingAgreementCount > 0 ? (
              <span className="rounded-full bg-[#fff5e8] px-2 py-0.5 text-[11px] font-semibold text-[#8a5413] dark:bg-[#3b2a16] dark:text-[#ffd39c]">
                {pendingAgreementCount}
              </span>
            ) : null}
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={() => setIsHelpDialogOpen(true)}
            className="rounded-xl px-3 py-2 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
          >
            <CircleHelp className="h-4 w-4 text-[color:var(--brand-primary)]" />
            Help Guide
          </DropdownMenuItem>

          <DropdownMenuCheckboxItem
            checked={walkthroughLaunchers.enabled}
            onCheckedChange={(nextValue) => walkthroughLaunchers.setEnabled(nextValue === true)}
            data-testid="toggle-page-walkthrough-launchers"
            className="rounded-xl px-3 py-2 pl-8 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
          >
            <PlayCircle className="h-4 w-4 text-[color:var(--brand-primary)]" />
            Page walkthrough launchers
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator className="bg-[color:var(--brand-surface)] dark:bg-[color:var(--dark-bg)]" />

          <DropdownMenuLabel className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-[color:var(--dark-text-muted)]">
            Appearance
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={currentTheme}
            onValueChange={(nextValue) => setTheme(nextValue)}
          >
            <DropdownMenuRadioItem
              value="light"
              className="rounded-xl px-3 py-2 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
            >
              <SunMedium className="h-4 w-4 text-[#d48a24]" />
              Light
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
              value="dark"
              className="rounded-xl px-3 py-2 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
            >
              <MoonStar className="h-4 w-4 text-[#6b7fd7]" />
              Dark
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
              value="system"
              className="rounded-xl px-3 py-2 text-[color:var(--brand-ink)] dark:text-[color:var(--dark-text)]"
            >
              <Monitor className="h-4 w-4 text-[#607586]" />
              System
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <HelpGuideDialog
        actorRole={actorRole}
        open={isHelpDialogOpen}
        onOpenChange={setIsHelpDialogOpen}
      />

      <UserAgreementDialog
        agreements={agreements}
        errorMessage={agreementErrorMessage}
        isLoading={isAgreementLoading}
        isSubmitting={isAgreementSubmitting}
        open={isAgreementDialogOpen}
        onAccept={handleAcceptAgreement}
        onOpenChange={setIsAgreementDialogOpen}
      />
    </>
  );
}
