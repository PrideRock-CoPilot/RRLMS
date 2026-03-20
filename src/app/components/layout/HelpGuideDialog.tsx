/**
 * Breadcrumbs: src > app > components > layout > HelpGuideDialog
 * Purpose: Render the HelpGuideDialog UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import type { LucideIcon } from "lucide-react";
import {

// Section: module implementation

  ArrowRight,
  CircleHelp,
  Compass,
  KeyRound,
  LayoutDashboard,
  Palette,
  PanelLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router";

import { hasMinimumRole } from "../../lib/accessPolicy";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

type HelpGuideDialogProps = {
  actorRole: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type QuickLink = {
  label: string;
  to: string;
  minimumRole: string | null;
};

type HelpTopic = {
  id: "overview" | "access" | "genie" | "account";
  label: string;
  summary: string;
  icon: LucideIcon;
};

const QUICK_LINKS: QuickLink[] = [
  { label: "Dashboard", to: "/", minimumRole: null },
  { label: "Submission Queue", to: "/submission-queue", minimumRole: "ANALYST" },
  { label: "Approval Inbox", to: "/approval-inbox", minimumRole: "ANALYST" },
  { label: "Reports", to: "/reports", minimumRole: "MANAGER" },
  { label: "Admin Configuration", to: "/admin-config", minimumRole: "ADMIN" },
];

const HELP_TOPICS: HelpTopic[] = [
  {
    id: "overview",
    label: "Overview",
    summary: "Where to go next",
    icon: Compass,
  },
  {
    id: "access",
    label: "Access",
    summary: "Why pages appear or disappear",
    icon: ShieldCheck,
  },
  {
    id: "genie",
    label: "Using Genie",
    summary: "Work with the docked assistant",
    icon: Sparkles,
  },
  {
    id: "account",
    label: "Account Menu",
    summary: "Agreement, theme, and help",
    icon: PanelLeft,
  },
];

function TopicCard({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-3xl border border-[#d8ebe2] bg-white p-5 shadow-sm dark:border-[#284339] dark:bg-[#13201b]">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf7f2] text-[#2d8b5f] dark:bg-[#1b3329] dark:text-[#cfe8dc]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-[#c4d8cf]">
        {body}
      </p>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2d8b5f]">
        {eyebrow}
      </div>
      <h2 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-[#f4faf7]">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 dark:text-[#c4d8cf]">
        {description}
      </p>
    </div>
  );
}

export function HelpGuideDialog({
  actorRole,
  open,
  onOpenChange,
}: HelpGuideDialogProps) {
  const allowedLinks = QUICK_LINKS.filter((link) =>
    hasMinimumRole(actorRole, link.minimumRole),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[min(96vw,92rem)] max-w-none overflow-hidden border border-[#d7ebe1] bg-white p-0 text-gray-900 dark:border-[#234034] dark:bg-[#13201b] dark:text-[#f4faf7] sm:max-w-none">
        <div className="border-b border-[#d7ebe1] bg-[linear-gradient(135deg,#f5fbf7_0%,#edf7f2_100%)] px-6 py-6 dark:border-[#234034] dark:bg-[linear-gradient(135deg,#101916_0%,#14231d_100%)]">
          <DialogHeader className="text-left">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#2d8b5f] shadow-sm dark:bg-[#183126] dark:text-[#d8eee5]">
                <CircleHelp className="h-5 w-5" />
              </div>
              <div className="inline-flex rounded-full border border-[#cfe3d8] bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1a4d3a] dark:border-[#294239] dark:bg-[#183126] dark:text-[#d8eee5]">
                {actorRole} workspace
              </div>
            </div>
            <DialogTitle className="text-2xl">Help Guide</DialogTitle>
            <DialogDescription className="max-w-3xl text-sm leading-6 text-gray-600 dark:text-[#c4d8cf]">
              Use this panel to find the next page, understand access behavior, and work with Genie without losing your place in the shell.
            </DialogDescription>
          </DialogHeader>
        </div>

        <Tabs defaultValue="overview" className="md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:gap-0">
          <aside className="border-b border-[#d7ebe1] bg-[#f7fbf9] px-4 py-4 dark:border-[#234034] dark:bg-[#101916] md:border-b-0 md:border-r md:px-3 md:py-5">
            <TabsList className="h-auto w-full flex-col items-stretch justify-start gap-2 rounded-none bg-transparent p-0">
              {HELP_TOPICS.map((topic) => {
                const Icon = topic.icon;

                return (
                  <TabsTrigger
                    key={topic.id}
                    value={topic.id}
                    className="w-full items-start justify-start rounded-2xl border border-transparent px-4 py-3 text-left data-[state=active]:border-[#cfe3d8] data-[state=active]:bg-white data-[state=active]:text-[#163b2e] data-[state=active]:shadow-sm dark:data-[state=active]:border-[#294239] dark:data-[state=active]:bg-[#13201b] dark:data-[state=active]:text-[#eff8f4]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-[#2d8b5f] shadow-sm dark:bg-[#13201b] dark:text-[#d8eee5]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{topic.label}</div>
                        <div className="mt-1 whitespace-normal text-xs leading-5 text-gray-500 dark:text-[#9ab8ab]">
                          {topic.summary}
                        </div>
                      </div>
                    </div>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </aside>

          <div className="max-h-[76vh] overflow-y-auto px-6 py-6">
            <TabsContent value="overview" className="mt-0 space-y-6">
              <SectionHeading
                eyebrow="Start Here"
                title="Get where you need to go"
                description="These shortcuts only show pages your current role can already access. Use them when you know the destination and want to move quickly."
              />

              <div className="flex flex-wrap gap-3">
                {allowedLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => onOpenChange(false)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#cfe3d8] bg-[#f7fbf9] px-4 py-2 text-sm font-medium text-[#1a4d3a] transition-colors hover:bg-[#edf7f2] dark:border-[#294239] dark:bg-[#101916] dark:text-[#e5f2ec] dark:hover:bg-[#16231e]"
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <TopicCard
                  icon={LayoutDashboard}
                  title="Daily workflow"
                  body="Start on the dashboard, move into the submission queue, and open the approval inbox when you need a tighter operational view."
                />
                <TopicCard
                  icon={Sparkles}
                  title="Keep context open"
                  body="Open Genie from the header when you want answers alongside the page you are already using instead of switching screens."
                />
                <TopicCard
                  icon={PanelLeft}
                  title="Use the account menu"
                  body="The bottom-left menu is now the shell control point for agreements, appearance, and help."
                />
              </div>
            </TabsContent>

            <TabsContent value="access" className="mt-0 space-y-6">
              <SectionHeading
                eyebrow="Access"
                title="Why something is missing"
                description="RRLMS hides routes and actions until the required identity, role, and agreement conditions are satisfied."
              />

              <div className="grid gap-4 md:grid-cols-3">
                <TopicCard
                  icon={KeyRound}
                  title="1. Sign in"
                  body="Protected pages stay closed until the request carries a valid Databricks-managed user context."
                />
                <TopicCard
                  icon={ShieldCheck}
                  title="2. Match your role"
                  body="Pages such as Reports, Analytics, and Admin Configuration only appear when your current assignment meets the route minimum."
                />
                <TopicCard
                  icon={PanelLeft}
                  title="3. Clear agreements"
                  body="If an active agreement requires acknowledgement, the app can block access until the current version is accepted."
                />
              </div>

              <div className="rounded-3xl border border-[#d8ebe2] bg-[#f7fbf9] p-5 dark:border-[#284339] dark:bg-[#101916]">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">
                  If a route disappears or denies access
                </h3>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    Confirm you are signed in with the right Databricks identity.
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    Check whether your current role is high enough for that page.
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    Open User Agreement from the account menu if the workspace is waiting on acknowledgement.
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="genie" className="mt-0 space-y-6">
              <SectionHeading
                eyebrow="Genie"
                title="Using Genie"
                description="Genie is designed to stay out of the way. Open it, ask a question, and keep the main app visible while you compare the answer with live workflow data."
              />

              <div className="grid gap-4 md:grid-cols-3">
                <TopicCard
                  icon={Sparkles}
                  title="Open the panel"
                  body="Use the sparkle icon in the header. On larger screens the workspace shifts to make room instead of being blocked."
                />
                <TopicCard
                  icon={Compass}
                  title="Ask focused questions"
                  body="Genie works best when you ask about overdue work, approvals, bottlenecks, or trends tied to the current operating picture."
                />
                <TopicCard
                  icon={PanelLeft}
                  title="Dismiss fast"
                  body="Press Esc or use the panel close control when you are done. Your page state stays intact."
                />
              </div>

              <div className="rounded-3xl border border-[#d8ebe2] bg-[#f7fbf9] p-5 dark:border-[#284339] dark:bg-[#101916]">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">
                  Good starter prompts
                </h3>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    "What submissions are currently overdue?"
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    "Show approval bottlenecks by owner."
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    "Which deadlines are coming up next?"
                  </div>
                  <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-700 shadow-sm dark:bg-[#13201b] dark:text-[#d4e7de]">
                    "Summarize current workload by state."
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="account" className="mt-0 space-y-6">
              <SectionHeading
                eyebrow="Account Menu"
                title="What lives in the bottom-left menu"
                description="Your account menu is the shell-level control point. It is meant for personal workspace actions, not page-specific business workflows."
              />

              <div className="grid gap-4 md:grid-cols-3">
                <TopicCard
                  icon={ShieldCheck}
                  title="User Agreement"
                  body="Review the active agreement library for your account and accept pending items without leaving the shell."
                />
                <TopicCard
                  icon={CircleHelp}
                  title="Help Guide"
                  body="Reopen this panel whenever you need orientation, quick navigation, or a reminder about how the shell behaves."
                />
                <TopicCard
                  icon={Palette}
                  title="Appearance"
                  body="Switch between light, dark, or system theme directly from the same menu."
                />
              </div>

              <div className="rounded-3xl border border-[#d8ebe2] bg-[#f7fbf9] p-5 dark:border-[#284339] dark:bg-[#101916]">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-[#f4faf7]">
                  What to expect next
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-[#c4d8cf]">
                  This menu is also where future account-level settings and support entry points should live, so the shell keeps one consistent place for personal controls.
                </p>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}