/**
 * Breadcrumbs: src > app > features > email-designer > use email template designer
 * Purpose: Own email designer state and mutation handlers while keeping the public wrapper thin.
 * Public contract: Exports the hook used by the email designer feature component.
 */
import { useRef, useState, type ChangeEvent } from "react";

import {
  buildEmailTemplateHtml,
  getSafeTemplateImageUrl,
} from "../../lib/emailTemplateRendering";
import { createPresetBlocks, type EmailPresetName } from "./emailDesignerConstants";
import { replaceParametersWithDefaults } from "./emailDesignerParameters";
import {
  createDefaultEmailTemplate,
  createEmailBlock,
  moveEmailBlocks,
} from "./emailDesignerState";
import type {
  EmailBlock,
  EmailBlockStyles,
  EmailTemplate,
} from "./emailDesignerTypes";

// Section: designer state and mutations

export function useEmailTemplateDesigner(initialTemplate?: EmailTemplate) {
  const [template, setTemplate] = useState<EmailTemplate>(
    initialTemplate ?? createDefaultEmailTemplate(),
  );
  const [editingBlock, setEditingBlock] = useState<EmailBlock | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeView, setActiveView] = useState<"design" | "html">("design");
  const [showSettings, setShowSettings] = useState(false);
  const [showParameterPicker, setShowParameterPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  const safeLogoUrl = getSafeTemplateImageUrl(template.logoUrl);
  const htmlOutput = buildEmailTemplateHtml(template);

  function updateBlock(updatedBlock: EmailBlock) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) =>
        block.id === updatedBlock.id ? updatedBlock : block,
      ),
    }));
    setEditingBlock((current) =>
      current?.id === updatedBlock.id ? updatedBlock : current,
    );
  }

  function updateEditingBlockStyles(patch: Partial<EmailBlockStyles>) {
    if (!editingBlock) {
      return;
    }
    updateBlock({
      ...editingBlock,
      styles: { ...editingBlock.styles, ...patch },
    });
  }

  function updateEditingBlockContent(content: string) {
    if (!editingBlock) {
      return;
    }
    updateBlock({ ...editingBlock, content });
  }

  function insertParameter(parameter: string) {
    if (!editingBlock || !contentTextareaRef.current) {
      return;
    }
    const textarea = contentTextareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextContent =
      editingBlock.content.slice(0, start) +
      parameter +
      editingBlock.content.slice(end);
    updateEditingBlockContent(nextContent);
    setShowParameterPicker(false);
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + parameter.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  }

  function addBlock(type: EmailBlock["type"]) {
    const newBlock = createEmailBlock(type);
    setTemplate((current) => ({
      ...current,
      blocks: [...current.blocks, newBlock],
    }));
    setEditingBlock(newBlock);
    setShowParameterPicker(false);
  }

  function selectBlock(block: EmailBlock) {
    setEditingBlock(block);
    setShowParameterPicker(false);
  }

  function closeBlockEditor() {
    setEditingBlock(null);
    setShowParameterPicker(false);
  }

  function moveBlock(fromIndex: number, toIndex: number) {
    setTemplate((current) => {
      if (
        toIndex < 0 ||
        toIndex >= current.blocks.length ||
        fromIndex === toIndex
      ) {
        return current;
      }
      const blocks = moveEmailBlocks(current.blocks, fromIndex, toIndex);
      return { ...current, blocks };
    });
  }

  function deleteBlock(blockId: string) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.filter((block) => block.id !== blockId),
    }));
    setEditingBlock((current) => (current?.id === blockId ? null : current));
  }

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const result =
        typeof loadEvent.target?.result === "string"
          ? loadEvent.target.result
          : "";
      setTemplate((current) => ({ ...current, logoUrl: result }));
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function downloadHtml() {
    const blob = new Blob([htmlOutput], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${template.name.replace(/\s+/g, "_")}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function loadPresetTemplate(preset: EmailPresetName) {
    setTemplate((current) => ({
      ...current,
      blocks: createPresetBlocks(preset, current.brandColor),
    }));
    closeBlockEditor();
  }

  return {
    template,
    editingBlock,
    showPreview,
    activeView,
    showSettings,
    showParameterPicker,
    fileInputRef,
    contentTextareaRef,
    safeLogoUrl,
    htmlOutput,
    setTemplate,
    setShowPreview,
    setActiveView,
    setShowSettings,
    setShowParameterPicker,
    updateBlock,
    updateEditingBlockStyles,
    replaceParametersWithDefaults,
    insertParameter,
    addBlock,
    selectBlock,
    closeBlockEditor,
    moveBlockUp: (index: number) => moveBlock(index, index - 1),
    moveBlockDown: (index: number) => moveBlock(index, index + 1),
    deleteBlock,
    handleLogoUpload,
    downloadHtml,
    loadPresetTemplate,
  };
}
