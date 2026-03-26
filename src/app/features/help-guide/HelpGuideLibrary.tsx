/**
 * Breadcrumbs: src > app > features > help-guide > help guide library
 * Purpose: Render the documentation and walkthrough library surfaces used inside the help guide dialog.
 * Public contract: Exports documentation and walkthrough panels that display safe, structured help content.
 */
import { useMemo, useState } from "react";
import { BookOpen, FileCode2, Map, PlayCircle, Users } from "lucide-react";
import { Link } from "react-router";

import { HelpGuideMockScreen } from "./HelpGuideMockScreens";
import { buildTrainingStepHref } from "./helpGuidePaths";
import {
  getDefaultHelpDocument,
  getDefaultWalkthrough,
  getHelpDocumentsByCategory,
  HELP_WALKTHROUGHS,
} from "./helpGuideRegistry";
import type { HelpDocumentCategory } from "./helpGuideTypes";

export function HelpGuideDocumentLibrary({ category }: { category: HelpDocumentCategory }) {
  const documents = useMemo(() => getHelpDocumentsByCategory(category), [category]);
  const [selectedDocumentId, setSelectedDocumentId] = useState(() => getDefaultHelpDocument(category)?.id ?? "");
  const selectedDocument = documents.find((document) => document.id === selectedDocumentId) ?? documents[0];

  if (!selectedDocument) {
    return null;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="space-y-3">
        {documents.map((document) => (
          <button
            key={document.id}
            type="button"
            onClick={() => setSelectedDocumentId(document.id)}
            className={`w-full rounded-3xl border px-4 py-4 text-left transition-colors ${
              document.id === selectedDocument.id ? "border-[color:var(--brand-border)] bg-white shadow-sm" : "border-transparent bg-[color:var(--brand-page-alt)] hover:border-[color:var(--brand-border)]"
            }`}
          >
            <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{document.title}</div>
            <div className="mt-1 text-sm leading-6 text-slate-600">{document.summary}</div>
            {document.beginnerSummary ? (
              <div className="mt-3 rounded-2xl bg-white/80 px-3 py-2 text-xs leading-5 text-slate-600 ring-1 ring-[#e3ecf9]">
                <span className="font-semibold text-[color:var(--brand-primary)]">Best if you're new:</span> {document.beginnerSummary}
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
              <span>{document.estimatedMinutes} min read</span>
              <span>{document.audience}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-6 rounded-[32px] border border-[color:var(--brand-border)] bg-white p-6 shadow-sm">
        <HeaderSummary
          eyebrow={category === "manual" ? "Manual" : category === "support" ? "Support guide" : "Technical reference"}
          title={selectedDocument.title}
          summary={selectedDocument.summary}
          docPath={selectedDocument.docPath}
        />

        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard icon={category === "manual" ? Users : FileCode2} title="Audience" body={selectedDocument.audience} />
          <InfoCard icon={BookOpen} title="Read time" body={`${selectedDocument.estimatedMinutes} minutes`} />
          <InfoCard icon={Map} title="Coverage" body={`${selectedDocument.sections.length} core sections`} />
        </div>

        <div className="space-y-5">
          {selectedDocument.sections.map((section) => (
            <div key={section.title} className="rounded-3xl border border-[#e3ecf9] bg-[#fbfcff] p-5">
              <div className="text-lg font-semibold text-[color:var(--brand-ink)]">{section.title}</div>
              <div className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets?.length ? (
                  <ul className="space-y-2 pl-5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="list-disc">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HelpGuideWalkthroughLibrary() {
  const [selectedWalkthroughId, setSelectedWalkthroughId] = useState(() => getDefaultWalkthrough()?.id ?? "");
  const selectedWalkthrough = HELP_WALKTHROUGHS.find((walkthrough) => walkthrough.id === selectedWalkthroughId) ?? HELP_WALKTHROUGHS[0];

  if (!selectedWalkthrough) {
    return null;
  }

  const firstStep = selectedWalkthrough.steps[0];
  const launchHref = firstStep ? buildTrainingStepHref(selectedWalkthrough.id, firstStep) : "/help";

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="space-y-3">
        {HELP_WALKTHROUGHS.map((walkthrough) => (
          <button
            key={walkthrough.id}
            type="button"
            onClick={() => setSelectedWalkthroughId(walkthrough.id)}
            className={`w-full rounded-3xl border px-4 py-4 text-left transition-colors ${
              walkthrough.id === selectedWalkthrough.id ? "border-[color:var(--brand-border)] bg-white shadow-sm" : "border-transparent bg-[color:var(--brand-page-alt)] hover:border-[color:var(--brand-border)]"
            }`}
          >
            <div className="text-sm font-semibold text-[color:var(--brand-ink)]">{walkthrough.title}</div>
            <div className="mt-1 text-sm leading-6 text-slate-600">{walkthrough.summary}</div>
            <div className="mt-3 text-xs font-semibold text-slate-500">
              {walkthrough.persona} · {walkthrough.durationMinutes} minute walkthrough
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-6 rounded-[32px] border border-[color:var(--brand-border)] bg-white p-6 shadow-sm">
        <HeaderSummary
          eyebrow="Guided walkthrough"
          title={selectedWalkthrough.title}
          summary={selectedWalkthrough.summary}
          docPath={selectedWalkthrough.docPath}
        />

        <div className="grid gap-4 md:grid-cols-4">
          <InfoCard icon={Users} title="Persona" body={selectedWalkthrough.persona} />
          <InfoCard icon={BookOpen} title="Duration" body={`${selectedWalkthrough.durationMinutes} minutes`} />
          <InfoCard icon={Map} title="Steps" body={`${selectedWalkthrough.steps.length} guided actions`} />
          <InfoCard icon={PlayCircle} title="Mode" body="Real seeded routes" />
        </div>

        <div className="rounded-3xl border border-[#dce7f7] bg-[color:var(--brand-page-alt)] p-5">
          <div className="text-sm font-semibold text-[color:var(--brand-ink)]">Launch live walkthrough</div>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This walkthrough opens real application routes with training query parameters. It uses seeded dummy records and overlays guided targets instead of a static replica.
          </p>
          <div className="mt-4">
            <Link
              to={launchHref}
              data-testid="help-walkthrough-launch"
              className="inline-flex items-center gap-2 rounded-full bg-[color:var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[color:var(--brand-primary-dark)]"
            >
              <PlayCircle className="h-4 w-4" />
              Launch live walkthrough
            </Link>
          </div>
        </div>

        <HelpGuideMockScreen kind={selectedWalkthrough.preview} title={`${selectedWalkthrough.title} Preview`} />

        <div className="space-y-4">
          {selectedWalkthrough.steps.map((step, index) => (
            <div key={step.id} className="rounded-3xl border border-[#e3ecf9] bg-[#fbfcff] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[color:var(--brand-primary)] text-sm font-semibold text-white">
                  {index + 1}
                </div>
                <div>
                  <div className="text-lg font-semibold text-[color:var(--brand-ink)]">{step.title}</div>
                  <div className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{step.actorRole}</div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{step.body}</p>
              {step.notes?.length ? (
                <ul className="mt-3 space-y-2 pl-5 text-sm text-slate-600">
                  {step.notes.map((note) => (
                    <li key={note} className="list-disc">
                      {note}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function HeaderSummary({
  eyebrow,
  title,
  summary,
  docPath,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  docPath: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--brand-primary)]">{eyebrow}</div>
        <h3 className="mt-2 text-2xl font-semibold text-[color:var(--brand-ink)]">{title}</h3>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{summary}</p>
      </div>
      <div className="rounded-2xl bg-[color:var(--brand-page-alt)] px-4 py-3 text-sm text-slate-600">
        <div className="font-semibold text-[color:var(--brand-ink)]">Documentation source</div>
        <div className="mt-1">{docPath}</div>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, title, body }: { icon: typeof Users; title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-[#e3ecf9] bg-[#fbfcff] p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[color:var(--brand-primary)] shadow-sm">
        <Icon className="h-5 w-5" />
      </div>
      <div className="mt-3 text-sm font-semibold text-[color:var(--brand-ink)]">{title}</div>
      <div className="mt-1 text-sm leading-6 text-slate-600">{body}</div>
    </div>
  );
}
