/**
 * Breadcrumbs: src > app > features > email-designer > email template designer feature
 * Purpose: Compose the email designer feature modules while preserving the existing public component contract.
 * Public contract: Exports the feature-level email template designer component.
 */
import { useEmailTemplateDesigner } from "./useEmailTemplateDesigner";
import { EmailTemplateBlockSettings } from "./EmailTemplateBlockSettings";
import { EmailTemplateBlockToolbar } from "./EmailTemplateBlockToolbar";
import { EmailTemplateDesignerCanvas } from "./EmailTemplateDesignerCanvas";
import { EmailTemplateDesignerSettingsPanel } from "./EmailTemplateDesignerSettingsPanel";
import { EmailTemplateDesignerToolbar } from "./EmailTemplateDesignerToolbar";
import { EmailTemplatePreviewModal } from "./EmailTemplatePreviewModal";
import type { EmailTemplateDesignerProps } from "./emailDesignerTypes";

// Section: feature composition

export function EmailTemplateDesignerFeature({
  initialTemplate,
  onSave,
}: EmailTemplateDesignerProps) {
  const designer = useEmailTemplateDesigner(initialTemplate);

  return (
    <div className="space-y-4">
      <EmailTemplateDesignerToolbar
        showSettings={designer.showSettings}
        templateName={designer.template.name}
        onTemplateNameChange={(name) =>
          designer.setTemplate((current) => ({ ...current, name }))
        }
        onToggleSettings={() => designer.setShowSettings((current) => !current)}
        onLoadPreset={designer.loadPresetTemplate}
        onTogglePreview={() => designer.setShowPreview((current) => !current)}
        onDownloadHtml={designer.downloadHtml}
        onSaveTemplate={() => onSave(designer.template)}
      />

      {designer.showSettings ? (
        <EmailTemplateDesignerSettingsPanel
          brandColor={designer.template.brandColor}
          safeLogoUrl={designer.safeLogoUrl}
          subject={designer.template.subject}
          fileInputRef={designer.fileInputRef}
          onLogoUpload={designer.handleLogoUpload}
          onClearLogo={() =>
            designer.setTemplate((current) => ({ ...current, logoUrl: "" }))
          }
          onSubjectChange={(subject) =>
            designer.setTemplate((current) => ({ ...current, subject }))
          }
          onBrandColorChange={(brandColor) =>
            designer.setTemplate((current) => ({ ...current, brandColor }))
          }
        />
      ) : null}

      <EmailTemplateBlockToolbar onAddBlock={designer.addBlock} />

      <div className="flex gap-4">
        <EmailTemplateDesignerCanvas
          activeView={designer.activeView}
          editingBlockId={designer.editingBlock?.id || null}
          htmlOutput={designer.htmlOutput}
          safeLogoUrl={designer.safeLogoUrl}
          template={designer.template}
          onActiveViewChange={designer.setActiveView}
          onDeleteBlock={designer.deleteBlock}
          onMoveBlockDown={designer.moveBlockDown}
          onMoveBlockUp={designer.moveBlockUp}
          onSelectBlock={designer.selectBlock}
        />
        <EmailTemplateBlockSettings
          editingBlock={designer.editingBlock}
          showParameterPicker={designer.showParameterPicker}
          templateBrandColor={designer.template.brandColor}
          contentTextareaRef={designer.contentTextareaRef}
          onClose={designer.closeBlockEditor}
          onInsertParameter={designer.insertParameter}
          onToggleParameterPicker={() =>
            designer.setShowParameterPicker((current) => !current)
          }
          onUpdateBlock={designer.updateBlock}
          onUpdateBlockStyles={designer.updateEditingBlockStyles}
        />
      </div>

      <EmailTemplatePreviewModal
        isOpen={designer.showPreview}
        template={designer.template}
        resolveText={designer.replaceParametersWithDefaults}
        onClose={() => designer.setShowPreview(false)}
      />
    </div>
  );
}
