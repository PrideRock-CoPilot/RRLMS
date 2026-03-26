/**
 * Breadcrumbs: src > app > features > help-guide > help guide center
 * Purpose: Render the shared help-center content so the same manuals, walkthroughs, and demo are available in both dialog and full-page form.
 * Public contract: Exports the shared help-center surface used by the dialog and the dedicated help route.
 */
import { ArrowRight, BookOpen, Compass, FileCode2, Headset, LayoutDashboard, PlaySquare, Route, Sparkles } from "lucide-react";
import { Link } from "react-router";

import { HelpGuideDocumentLibrary, HelpGuideWalkthroughLibrary } from "./HelpGuideLibrary";
import { HelpGuideNarratedDemo } from "./HelpGuideNarratedDemo";
import { HELP_DOCUMENTS, HELP_WALKTHROUGHS } from "./helpGuideRegistry";
import { hasMinimumRole } from "../../lib/accessPolicy";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";

type QuickLink = {
  label: string;
  to: string;
  minimumRole: string | null;
};

type HelpTopic = {
  id: "overview" | "manuals" | "support" | "walkthroughs" | "technical" | "demo";
  label: string;
  summary: string;
  icon: typeof Compass;
};

type HelpGuideCenterProps = {
  actorRole: string;
  onNavigate?: () => void;
  surface: "dialog" | "page";
};

const QUICK_LINKS: QuickLink[] = [
  { label: "Dashboard", to: "/", minimumRole: null },
  { label: "Help Center", to: "/help", minimumRole: null },
  { label: "Requests", to: "/requests", minimumRole: "ANALYST" },
  { label: "Report Catalog", to: "/report-catalog", minimumRole: "ANALYST" },
  { label: "Submission Queue", to: "/submission-queue", minimumRole: "ANALYST" },
  { label: "Approval Inbox", to: "/approval-inbox", minimumRole: "ANALYST" },
  { label: "Reports", to: "/reports", minimumRole: "MANAGER" },
  { label: "Analytics", to: "/analytics", minimumRole: "MANAGER" },
  { label: "Approval History", to: "/approval-history", minimumRole: "MANAGER" },
  { label: "Audit Log", to: "/audit-log", minimumRole: "ADMIN" },
  { label: "Email Templates", to: "/admin/email-templates", minimumRole: "ADMIN" },
  { label: "Admin Configuration", to: "/admin-config", minimumRole: "ADMIN" },
];

const HELP_TOPICS: HelpTopic[] = [
  { id: "overview", label: "Overview", summary: "Quick links and documentation map", icon: Compass },
  { id: "manuals", label: "Manuals", summary: "User and operating guidance", icon: BookOpen },
  { id: "support", label: "Support SOPs", summary: "Checklists, support playbooks, and ownership", icon: Headset },
  { id: "walkthroughs", label: "Walkthroughs", summary: "Seeded live routes with training overlays", icon: Route },
  { id: "technical", label: "Technical Docs", summary: "Architecture and integration references", icon: FileCode2 },
  { id: "demo", label: "Narrated Demo", summary: "Recorded showcase with captions and transcript", icon: PlaySquare },
];

export function HelpGuideCenter({ actorRole, onNavigate, surface }: HelpGuideCenterProps) {
  const allowedLinks = QUICK_LINKS.filter((link) => hasMinimumRole(actorRole, link.minimumRole));
  const manualCount = HELP_DOCUMENTS.filter((document) => document.category === "manual").length;
  const supportCount = HELP_DOCUMENTS.filter((document) => document.category === "support").length;
  const technicalCount = HELP_DOCUMENTS.filter((document) => document.category === "technical").length;
  const walkthroughCount = HELP_WALKTHROUGHS.length;

  return (
    <Tabs defaultValue="overview" className="md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:gap-0">
      <aside className="border-b border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] px-4 py-4 md:border-b-0 md:border-r md:px-3 md:py-5">
        <TabsList className="h-auto w-full flex-col items-stretch justify-start gap-2 rounded-none bg-transparent p-0">
          {HELP_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <TabsTrigger
                key={topic.id}
                value={topic.id}
                className="w-full items-start justify-start rounded-2xl border border-transparent px-4 py-3 text-left data-[state=active]:border-[color:var(--brand-border)] data-[state=active]:bg-white data-[state=active]:text-[color:var(--brand-ink)] data-[state=active]:shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-white text-[var(--primary)] shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{topic.label}</div>
                    <div className="mt-1 whitespace-normal text-xs leading-5 text-gray-500">{topic.summary}</div>
                  </div>
                </div>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </aside>

      <div className={surface === "dialog" ? "max-h-[76vh] overflow-y-auto px-6 py-6" : "px-6 py-6"}>
        <TabsContent value="overview" className="mt-0 space-y-6">
          <SectionHeading
            eyebrow="Start Here"
            title="Learn the app without leaving the workspace"
            description="The help center combines beginner-safe manuals, route-aware walkthroughs, technical references, and a narrated cross-role demo built for training and department handoffs."
          />

          <div className="flex flex-wrap gap-3">
            {allowedLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={onNavigate}
                className="inline-flex items-center gap-2 rounded-full border border-[color:var(--brand-border)] bg-[color:var(--brand-page-alt)] px-4 py-2 text-sm font-medium text-[color:var(--brand-primary-dark)] transition-colors hover:bg-[color:var(--brand-surface)]"
              >
                {link.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <OverviewCard icon={LayoutDashboard} title="Beginner-first manuals" body="Start with First Day Quick Start if you have never used RRLMS before." />
            <OverviewCard icon={Route} title="Live walkthroughs" body="Practice on real routes using seeded dummy records and step overlays." />
            <OverviewCard icon={PlaySquare} title="Narrated master demo" body="Open the fullscreen end-to-end story with recorded clicks, captions, and transcript access without exposing live data." />
            <OverviewCard icon={FileCode2} title="Technical references" body="Hand future maintainers clear contracts for training mode, seed data, and audio assets." />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#d8ebe2] bg-white p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900">Common starting questions</h3>
              <div className="mt-4 space-y-3 text-sm leading-6 text-gray-600">
                <QuickAnswer question="I have never used this app before. Where do I start?" answer="Open Manuals and read First Day Quick Start first. Then launch the live walkthrough for your role." />
                <QuickAnswer question="I need to practice without touching live data." answer="Open Walkthroughs. Each walkthrough launches real seeded routes with a training overlay." />
                <QuickAnswer question="I need a safe demo for another department." answer="Open Narrated Demo. It uses the same dummy storyline and showcase records, but now plays as a prerecorded walkthrough with captions and transcript access." />
                <QuickAnswer question="I can see a page in the left navigation but I do not know what it is for." answer="Open Manuals. The route-aware guides now cover Requests, Report Catalog, Submission Detail, Approval History, Audit Log, Reports, Analytics, Admin Configuration, and Email Templates." />
              </div>
            </div>

            <div className="rounded-3xl border border-[#d8ebe2] bg-[color:var(--brand-page-alt)] p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-900">Using Genie</h3>
              <div className="mt-4 space-y-3 text-sm leading-6 text-gray-600">
                <PathStep step="1" title="Learn the route first" body="Use manuals or walkthroughs to understand the page structure before asking a detailed question." />
                <PathStep step="2" title="Use Genie for focused follow-up" body="Once you know the route, use Genie for targeted questions about the current page, workflow, or data point." />
                <PathStep step="3" title="Return to Help Center for process training" body="Genie helps with focused questions. The Help Center remains the source for structured onboarding and demo flows." />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#d8ebe2] bg-[color:var(--brand-page-alt)] p-5">
            <h3 className="text-sm font-semibold text-gray-900">What is in this library</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <LibrarySummaryCard
                title="Manuals"
                count={`${manualCount} guides`}
                body="Begin with First Day Quick Start, then move into route-specific operating guides for Requests, Report Catalog, Submission Detail, approval review, and admin controls."
              />
              <LibrarySummaryCard
                title="Support SOPs"
                count={`${supportCount} guides`}
                body="Use these when you need repeatable onboarding, admin operations, or support triage steps instead of ad hoc troubleshooting."
              />
              <LibrarySummaryCard
                title="Walkthroughs"
                count={`${walkthroughCount} guided flows`}
                body="Launch seeded real-route training for analysts, reviewers, admins, or the full cross-role product story."
              />
              <LibrarySummaryCard
                title="Technical docs"
                count={`${technicalCount} references`}
                body="Open these when you need architecture, integration boundaries, training-mode behavior, or narration asset contracts."
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="manuals" className="mt-0 space-y-6">
          <SectionHeading eyebrow="Manuals" title="Business and operational guidance" description="These guides explain how the application is used day to day, including first-day orientation and the normal reporting cycle." />
          <HelpGuideDocumentLibrary category="manual" />
        </TabsContent>

        <TabsContent value="support" className="mt-0 space-y-6">
          <SectionHeading eyebrow="Support SOPs" title="Support playbooks, onboarding checklists, and ownership" description="These documents are for support teams, administrators, instructors, and maintainers who need repeatable triage steps and a clear ownership model." />
          <HelpGuideDocumentLibrary category="support" />
        </TabsContent>

        <TabsContent value="walkthroughs" className="mt-0 space-y-6">
          <SectionHeading eyebrow="Walkthroughs" title="Seeded real-route training" description="Each walkthrough uses deterministic dummy data and launches real pages with a training overlay instead of relying on static mock replicas." />
          <HelpGuideWalkthroughLibrary />
        </TabsContent>

        <TabsContent value="technical" className="mt-0 space-y-6">
          <SectionHeading eyebrow="Technical Docs" title="Architecture and integration references" description="These references are intended for engineers, support teams, and technical reviewers who need to understand structure, runtime assumptions, and operator-run demo tooling." />
          <HelpGuideDocumentLibrary category="technical" />
        </TabsContent>

        <TabsContent value="demo" className="mt-0 space-y-6">
          <SectionHeading eyebrow="Narrated Demo" title="Cross-role showcase with prerecorded playback" description="This presentation uses a compiled recording of the seeded product walkthrough with synchronized voiceover, closed captions, transcript access, and a fullscreen route for department presentations." />
          <HelpGuideNarratedDemo />
        </TabsContent>
      </div>
    </Tabs>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">{eyebrow}</div>
      <h2 className="mt-2 text-2xl font-semibold text-gray-900">{title}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}

function OverviewCard({ icon: Icon, title, body }: { icon: typeof Compass; title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-[#d8ebe2] bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--brand-surface)] text-[var(--primary)]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-600">{body}</p>
    </div>
  );
}

function QuickAnswer({ question, answer }: { question: string; answer: string }) {
  return (
    <div className="rounded-2xl border border-[#dce7f7] bg-[color:var(--brand-page-alt)] px-4 py-3">
      <div className="font-semibold text-[color:var(--brand-ink)]">{question}</div>
      <div className="mt-1">{answer}</div>
    </div>
  );
}

function PathStep({ step, title, body }: { step: string; title: string; body: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-[#dce7f7] bg-white px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--brand-primary)] text-xs font-semibold text-white">{step}</div>
      <div>
        <div className="font-semibold text-[color:var(--brand-ink)]">{title}</div>
        <div className="mt-1">{body}</div>
      </div>
    </div>
  );
}

function LibrarySummaryCard({ title, count, body }: { title: string; count: string; body: string }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-4 text-sm text-gray-700 shadow-sm">
      <div className="font-semibold text-[color:var(--brand-ink)]">{title}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">{count}</div>
      <div className="mt-3 leading-6 text-gray-600">{body}</div>
    </div>
  );
}
