/**
 * Breadcrumbs: src > app > pages > EmailTemplates
 * Purpose: Orchestrate the EmailTemplates page without burying domain logic in JSX.
 * Public contract: Exports the route-level page component for this feature.
 */
import { useEffect, useMemo, useState } from "react";
import { Copy, Edit, Mail, Plus, Search, Star, Trash2 } from "lucide-react";

import {

// Section: module implementation

  EmailTemplateDesigner,
  type EmailBlock,
  type EmailTemplate,
} from "../components/EmailTemplateDesigner";
import { LoadingScreen } from "../components/ui/LoadingScreen";
import {
  createEmailTemplate,
  deleteEmailTemplate,
  fetchEmailTemplates,
  setDefaultEmailTemplate,
  updateEmailTemplate,
  type JsonRecord,
} from "../lib/rrlmsApi";
import type { EmailTemplateSummary } from "../lib/rrlmsModels";

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeBlockType(value: unknown): EmailBlock["type"] {
  switch (value) {
    case "header":
    case "text":
    case "image":
    case "button":
    case "divider":
    case "spacer":
    case "bulletList":
      return value;
    default:
      return "text";
  }
}

function toDesignerBlock(block: JsonRecord, index: number): EmailBlock {
  const styles = isJsonRecord(block.styles) ? block.styles : {};

  return {
    id: typeof block.id === "string" ? block.id : `block-${index + 1}`,
    type: normalizeBlockType(block.type),
    content: typeof block.content === "string" ? block.content : "",
    styles: {
      fontWeight: styles.fontWeight === "bold" ? "bold" : styles.fontWeight === "normal" ? "normal" : undefined,
      fontStyle: styles.fontStyle === "italic" ? "italic" : styles.fontStyle === "normal" ? "normal" : undefined,
      textDecoration:
        styles.textDecoration === "underline"
          ? "underline"
          : styles.textDecoration === "none"
            ? "none"
            : undefined,
      fontSize: typeof styles.fontSize === "string" ? styles.fontSize : undefined,
      color: typeof styles.color === "string" ? styles.color : undefined,
      backgroundColor:
        typeof styles.backgroundColor === "string" ? styles.backgroundColor : undefined,
      textAlign:
        styles.textAlign === "center" || styles.textAlign === "right" || styles.textAlign === "left"
          ? styles.textAlign
          : undefined,
      padding: typeof styles.padding === "string" ? styles.padding : undefined,
      imageUrl: typeof styles.imageUrl === "string" ? styles.imageUrl : undefined,
      buttonColor: typeof styles.buttonColor === "string" ? styles.buttonColor : undefined,
      buttonText: typeof styles.buttonText === "string" ? styles.buttonText : undefined,
      buttonLink: typeof styles.buttonLink === "string" ? styles.buttonLink : undefined,
      height: typeof styles.height === "string" ? styles.height : undefined,
    },
  };
}

function toDesignerTemplate(template: EmailTemplateSummary): EmailTemplate {
  return {
    id: template.id,
    name: template.name,
    subject: template.subject,
    logoUrl: template.logoUrl,
    brandColor: template.brandColor,
    blocks: template.blocks.map((block, index) => toDesignerBlock(block, index)),
  };
}

function toPayload(template: EmailTemplate) {
  return {
    name: template.name,
    subject: template.subject,
    logoUrl: template.logoUrl,
    brandColor: template.brandColor,
    blocks: template.blocks,
  };
}

export function EmailTemplates() {
  const [templates, setTemplates] = useState<EmailTemplateSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplateSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  async function loadTemplates() {
    setIsLoading(true);
    try {
      const data = await fetchEmailTemplates();
      setTemplates(data);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to load email templates.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadTemplates();
  }, []);

  const filteredTemplates = useMemo(
    () =>
      templates.filter(
        (template) =>
          template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          template.subject.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [searchQuery, templates],
  );

  async function handleSaveTemplate(template: EmailTemplate) {
    try {
      if (editingTemplate) {
        await updateEmailTemplate(editingTemplate.id, toPayload(template));
        setNotice("Email template updated successfully.");
        setEditingTemplate(null);
      } else {
        await createEmailTemplate(toPayload(template));
        setNotice("Email template created successfully.");
        setIsCreating(false);
      }
      await loadTemplates();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save email template.");
    }
  }

  async function handleDuplicate(template: EmailTemplateSummary) {
    try {
      await createEmailTemplate({
        name: `${template.name} (Copy)`,
        subject: template.subject,
        logoUrl: template.logoUrl,
        brandColor: template.brandColor,
        blocks: template.blocks,
      });
      setNotice("Email template duplicated successfully.");
      await loadTemplates();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to duplicate email template.");
    }
  }

  async function handleDelete(template: EmailTemplateSummary) {
    if (template.isDefault) {
      setErrorMessage("Cannot delete the default template.");
      return;
    }

    if (!window.confirm(`Delete email template "${template.name}"?`)) {
      return;
    }

    try {
      await deleteEmailTemplate(template.id);
      setNotice("Email template deleted successfully.");
      await loadTemplates();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to delete email template.");
    }
  }

  async function handleSetDefault(template: EmailTemplateSummary) {
    try {
      await setDefaultEmailTemplate(template.id);
      setNotice(`"${template.name}" is now the default email template.`);
      await loadTemplates();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to update the default email template.");
    }
  }

  function resetDesignerState() {
    setIsCreating(false);
    setEditingTemplate(null);
    setErrorMessage("");
  }

  if (isCreating || editingTemplate) {
    return (
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {editingTemplate ? "Edit Email Template" : "Create Email Template"}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Design professional email templates for approval requests
            </p>
          </div>
          <button
            type="button"
            onClick={resetDesignerState}
            className="rounded-md bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <EmailTemplateDesigner
          initialTemplate={editingTemplate ? toDesignerTemplate(editingTemplate) : undefined}
          onSave={handleSaveTemplate}
        />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Email Templates</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage email templates for approval requests and notifications
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setNotice("");
            setIsCreating(true);
          }}
          className="flex items-center gap-2 rounded-md bg-[#2d8b5f] px-4 py-2 text-white hover:bg-[#3d9b6f]"
        >
          <Plus className="h-4 w-4" />
          Create Template
        </button>
      </div>

      {notice && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {notice}
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search templates by name or subject..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 focus:border-[#2d8b5f] focus:outline-none focus:ring-2 focus:ring-[#2d8b5f]"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingScreen message="Loading email templates..." minHeight="400px" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                data-testid={`email-template-card-${template.id}`}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-32 items-center justify-center bg-linear-to-br from-[#2d8b5f] via-[#3d9b6f] to-[#5dbb8f] p-4">
                  <Mail className="h-12 w-12 text-white opacity-80" />
                </div>

                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="flex items-center gap-2 font-bold text-gray-800">
                      {template.name}
                      {template.isDefault && (
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      )}
                    </h3>
                  </div>

                  <p className="mb-3 line-clamp-2 text-sm text-gray-600">{template.subject}</p>

                  <div className="mb-4 text-xs text-gray-500">
                    <p>Created: {new Date(template.createdAt).toLocaleDateString()}</p>
                    <p>Updated: {new Date(template.updatedAt).toLocaleDateString()}</p>
                    <p>By: {template.createdBy}</p>
                    <p>Blocks: {template.blocks.length}</p>
                    <p>Brand Color: {template.brandColor}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setNotice("");
                        setEditingTemplate(template);
                      }}
                      data-testid={`email-template-edit-${template.id}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                    >
                      <Edit className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(template)}
                      data-testid={`email-template-duplicate-${template.id}`}
                      className="rounded bg-gray-600 px-3 py-2 text-sm text-white hover:bg-gray-700"
                      title="Duplicate template"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    {!template.isDefault && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleSetDefault(template)}
                          data-testid={`email-template-set-default-${template.id}`}
                          className="rounded bg-yellow-600 px-3 py-2 text-sm text-white hover:bg-yellow-700"
                          title="Set as default"
                        >
                          <Star className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(template)}
                          data-testid={`email-template-delete-${template.id}`}
                          className="rounded bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                          title="Delete template"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white py-12 text-center">
              <Mail className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              <p className="text-gray-600">No templates found</p>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search or create a new template
              </p>
            </div>
          )}
        </>
      )}

      <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="mb-2 font-bold text-blue-900">Available Template Variables</h3>
        <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{APPROVER_NAME}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Approver&apos;s name</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{REPORT_NAME}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Report name</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{PERIOD}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Reporting period</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{PAYOR}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Payor name</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{STATE}}"}</code>
            <p className="mt-1 text-xs text-blue-600">State</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{DUE_DATE}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Due date</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{APPROVAL_LINK}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Approval link</p>
          </div>
          <div>
            <code className="rounded bg-blue-100 px-2 py-1 text-blue-700">{"{{SUBMITTER}}"}</code>
            <p className="mt-1 text-xs text-blue-600">Submitter name</p>
          </div>
        </div>
      </div>
    </div>
  );
}