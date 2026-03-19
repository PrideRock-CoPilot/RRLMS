import { useState } from "react";
import {
  ChevronsUpDown,
  CircleHelp,
  Monitor,
  MoonStar,
  ShieldCheck,
  SunMedium,
} from "lucide-react";
import { useTheme } from "next-themes";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  DropdownMenu,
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
};

type AccountDialogKey = "agreement" | "help" | null;
type ThemePreference = "light" | "dark" | "system";

const ACCOUNT_DIALOG_COPY: Record<
  Exclude<AccountDialogKey, null>,
  { title: string; description: string; body: string }
> = {
  agreement: {
    title: "User Agreement",
    description:
      "RRLMS enforces required user agreements before protected pages open.",
    body:
      "Agreement history is not exposed in the shell yet. When a new agreement requires acknowledgement, RRLMS will interrupt access and present it before the workspace unlocks.",
  },
  help: {
    title: "Help Guide",
    description:
      "This menu is the new home for shell-level help and support shortcuts.",
    body:
      "The help guide entry point is in place, but the guided content is still under development. Keep using existing process documentation until that page lands.",
  },
};

function getActorInitials(actorName: string) {
  const initials = actorName
    .split(/\s+/)
    .map((part) => part.trim()[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "U";
}

export function SidebarAccountMenu({
  actorEmail,
  actorName,
  actorRole,
  isSidebarCollapsed,
}: SidebarAccountMenuProps) {
  const [activeDialog, setActiveDialog] = useState<AccountDialogKey>(null);
  const { theme, setTheme } = useTheme();

  const currentTheme = (theme ?? "system") as ThemePreference;
  const dialogCopy = activeDialog ? ACCOUNT_DIALOG_COPY[activeDialog] : null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="sidebar-account-trigger"
            title={isSidebarCollapsed ? actorName : undefined}
            className={cn(
              "group flex w-full items-center rounded-2xl border border-[#d7ebe1] bg-[#f7fbf9] text-left text-[#163b2e] shadow-sm transition-colors hover:bg-[#edf7f2] dark:border-[#234034] dark:bg-[#13201b] dark:text-[#eff8f4] dark:hover:bg-[#1a2b24]",
              isSidebarCollapsed ? "justify-center px-2 py-3" : "justify-between px-3 py-3",
            )}
          >
            <div
              className={cn(
                "flex min-w-0 items-center gap-3",
                isSidebarCollapsed && "justify-center",
              )}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a4d3a] to-[#2d6b4f] text-sm font-semibold text-white shadow-sm dark:from-[#23503e] dark:to-[#356851]">
                {getActorInitials(actorName)}
              </div>

              {!isSidebarCollapsed ? (
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{actorName}</div>
                  <div className="truncate text-xs text-gray-500 dark:text-[#9ab8ab]">
                    {actorRole} | {actorEmail}
                  </div>
                </div>
              ) : null}
            </div>

            {!isSidebarCollapsed ? (
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-gray-400 transition-transform group-data-[state=open]:rotate-180 dark:text-[#8fa99d]" />
            ) : null}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align={isSidebarCollapsed ? "start" : "end"}
          side={isSidebarCollapsed ? "right" : "top"}
          sideOffset={8}
          className="w-72 rounded-2xl border border-[#d7ebe1] bg-white p-2 shadow-[0_20px_50px_rgba(15,32,25,0.16)] dark:border-[#234034] dark:bg-[#13201b]"
        >
          <DropdownMenuLabel className="px-3 py-2">
            <div className="text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">
              {actorName}
            </div>
            <div className="truncate text-xs text-gray-500 dark:text-[#9ab8ab]">
              {actorEmail}
            </div>
            <div className="mt-2 inline-flex rounded-full bg-[#edf7f2] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1a4d3a] dark:bg-[#1d362d] dark:text-[#d8eee5]">
              {actorRole}
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-[#e6f1ec] dark:bg-[#284339]" />

          <DropdownMenuItem
            onSelect={() => setActiveDialog("agreement")}
            className="rounded-xl px-3 py-2 text-[#163b2e] dark:text-[#eff8f4]"
          >
            <ShieldCheck className="h-4 w-4 text-[#2d8b5f]" />
            User Agreement
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={() => setActiveDialog("help")}
            className="rounded-xl px-3 py-2 text-[#163b2e] dark:text-[#eff8f4]"
          >
            <CircleHelp className="h-4 w-4 text-[#2d8b5f]" />
            Help Guide
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-[#e6f1ec] dark:bg-[#284339]" />

          <DropdownMenuLabel className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-[#9ab8ab]">
            Appearance
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={currentTheme}
            onValueChange={(nextValue) => setTheme(nextValue)}
          >
            <DropdownMenuRadioItem
              value="light"
              className="rounded-xl px-3 py-2 text-[#163b2e] dark:text-[#eff8f4]"
            >
              <SunMedium className="h-4 w-4 text-[#d48a24]" />
              Light
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
              value="dark"
              className="rounded-xl px-3 py-2 text-[#163b2e] dark:text-[#eff8f4]"
            >
              <MoonStar className="h-4 w-4 text-[#6b7fd7]" />
              Dark
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem
              value="system"
              className="rounded-xl px-3 py-2 text-[#163b2e] dark:text-[#eff8f4]"
            >
              <Monitor className="h-4 w-4 text-[#607586]" />
              System
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={activeDialog !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setActiveDialog(null);
          }
        }}
      >
        <DialogContent className="max-w-md border border-[#d7ebe1] bg-white text-gray-900 dark:border-[#234034] dark:bg-[#13201b] dark:text-[#f4faf7]">
          {dialogCopy ? (
            <>
              <DialogHeader>
                <DialogTitle>{dialogCopy.title}</DialogTitle>
                <DialogDescription className="text-gray-600 dark:text-[#b3c9bd]">
                  {dialogCopy.description}
                </DialogDescription>
              </DialogHeader>
              <div className="text-sm leading-6 text-gray-700 dark:text-[#d4e7de]">
                {dialogCopy.body}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
