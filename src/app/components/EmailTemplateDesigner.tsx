import { useRef, useState, type ChangeEvent } from 'react';
import {
  Type,
  Image as ImageIcon,
  AlignLeft,
  List,
  Mail,
  Palette,
  Eye,
  Download,
  Upload,
  Trash2,
  Plus,
  Bold,
  Italic,
  Underline,
  Sparkles,
  CheckCircle2,
  Settings,
  Save,
  Code,
  ChevronDown,
  ChevronUp,
  Variable,
} from 'lucide-react';
import {
  buildEmailTemplateHtml,
  getSafeTemplateImageUrl,
  renderEmailBlockPreview,
  renderEmailTemplatePreview,
} from '../lib/emailTemplateRendering';

// Available font families for email
const FONT_FAMILIES = [
  { value: 'Arial, sans-serif', label: 'Arial' },
  { value: "'Helvetica Neue', Helvetica, sans-serif", label: 'Helvetica' },
  { value: "'Segoe UI', Tahoma, Geneva, sans-serif", label: 'Segoe UI' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: "'Times New Roman', Times, serif", label: 'Times New Roman' },
  { value: "'Courier New', Courier, monospace", label: 'Courier New' },
  { value: 'Verdana, sans-serif', label: 'Verdana' },
  { value: 'Trebuchet MS, sans-serif', label: 'Trebuchet MS' },
];

// Available parameters and their default preview values
const EMAIL_PARAMETERS = [
  { placeholder: '{{APPROVER_NAME}}', defaultValue: 'John Smith', description: 'Approver name' },
  { placeholder: '{{REPORT_NAME}}', defaultValue: 'Quarterly Financial Report', description: 'Report name' },
  { placeholder: '{{PERIOD}}', defaultValue: 'Q4 2025', description: 'Reporting period' },
  { placeholder: '{{PAYOR}}', defaultValue: 'Medicare', description: 'Payor name' },
  { placeholder: '{{STATE}}', defaultValue: 'California', description: 'State' },
  { placeholder: '{{DUE_DATE}}', defaultValue: 'March 31, 2026', description: 'Due date' },
  { placeholder: '{{SUBMISSION_ID}}', defaultValue: 'SUB-2026-001', description: 'Submission ID' },
  { placeholder: '{{APPROVAL_LINK}}', defaultValue: 'https://app.example.com/approve/12345', description: 'Approval link' },
  { placeholder: '{{REQUESTER_NAME}}', defaultValue: 'Jane Doe', description: 'Requester name' },
  { placeholder: '{{PRIORITY}}', defaultValue: 'High', description: 'Priority level' },
  { placeholder: '{{COMMENTS}}', defaultValue: 'Please review the attached documentation', description: 'Additional comments' },
];

// Set of valid parameter placeholders for quick lookup
const VALID_PARAMETERS = new Set(EMAIL_PARAMETERS.map(p => p.placeholder));

// Helper to check if a parameter is valid
const isValidParameter = (param: string): boolean => {
  return VALID_PARAMETERS.has(param);
};

// Helper to replace parameters with default values for preview
const replaceParametersWithDefaults = (text: string): string => {
  let result = text;
  EMAIL_PARAMETERS.forEach(({ placeholder, defaultValue }) => {
    result = result.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), defaultValue);
  });
  return result;
};

export type EmailBlock = {
  id: string;
  type: 'header' | 'text' | 'image' | 'button' | 'divider' | 'spacer' | 'bulletList';
  content: string;
  styles: {
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline';
    fontSize?: string;
    fontFamily?: string;
    color?: string;
    backgroundColor?: string;
    textAlign?: 'left' | 'center' | 'right';
    padding?: string;
    imageUrl?: string;
    buttonColor?: string;
    buttonText?: string;
    buttonLink?: string;
    height?: string;
    listStyleType?: string;
  };
};

export type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  logoUrl: string;
  brandColor: string;
  blocks: EmailBlock[];
};

const BLOCK_TYPES = [
  { type: 'header', icon: Type, label: 'Header', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { type: 'text', icon: AlignLeft, label: 'Text Block', color: 'bg-green-100 text-green-700 border-green-300' },
  { type: 'image', icon: ImageIcon, label: 'Image', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { type: 'button', icon: CheckCircle2, label: 'Button', color: 'bg-orange-100 text-orange-700 border-orange-300' },
  { type: 'bulletList', icon: List, label: 'Bullet List', color: 'bg-teal-100 text-teal-700 border-teal-300' },
  { type: 'divider', icon: AlignLeft, label: 'Divider', color: 'bg-gray-100 text-gray-700 border-gray-300' },
  { type: 'spacer', icon: AlignLeft, label: 'Spacer', color: 'bg-gray-100 text-gray-600 border-gray-300' },
];

interface EmailTemplateDesignerProps {
  initialTemplate?: EmailTemplate;
  onSave: (template: EmailTemplate) => void;
}

export function EmailTemplateDesigner({ initialTemplate, onSave }: EmailTemplateDesignerProps) {
  const [template, setTemplate] = useState<EmailTemplate>(
    initialTemplate || {
      id: `TMPL-${Date.now()}`,
      name: 'Approval Request Email',
      subject: 'Approval Required: {{REPORT_NAME}} - {{PERIOD}}',
      logoUrl: '',
      brandColor: '#2d8b5f',
      blocks: [],
    }
  );

  const [editingBlock, setEditingBlock] = useState<EmailBlock | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeView, setActiveView] = useState<'design' | 'html'>('design');
  const [showSettings, setShowSettings] = useState(false);
  const [showParameterPicker, setShowParameterPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Insert parameter at cursor position
  const insertParameter = (parameter: string) => {
    if (editingBlock && contentTextareaRef.current) {
      const textarea = contentTextareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentContent = editingBlock.content;
      const newContent = currentContent.substring(0, start) + parameter + currentContent.substring(end);
      
      updateBlock({ ...editingBlock, content: newContent });
      
      // Set cursor position after inserted parameter
      setTimeout(() => {
        textarea.focus();
        const newPosition = start + parameter.length;
        textarea.setSelectionRange(newPosition, newPosition);
      }, 0);
    }
    setShowParameterPicker(false);
  };

  const addBlock = (type: string) => {
    const newBlock: EmailBlock = {
      id: `block-${Date.now()}`,
      type: type as EmailBlock['type'],
      content: '',
      styles: {},
    };

    setTemplate({
      ...template,
      blocks: [...template.blocks, newBlock],
    });

    setTimeout(() => setEditingBlock(newBlock), 100);
  };

  const moveBlockUp = (index: number) => {
    if (index === 0) return;
    const newBlocks = [...template.blocks];
    [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
    setTemplate({ ...template, blocks: newBlocks });
  };

  const moveBlockDown = (index: number) => {
    if (index === template.blocks.length - 1) return;
    const newBlocks = [...template.blocks];
    [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
    setTemplate({ ...template, blocks: newBlocks });
  };

  const updateBlock = (updatedBlock: EmailBlock) => {
    setTemplate({
      ...template,
      blocks: template.blocks.map(b => (b.id === updatedBlock.id ? updatedBlock : b)),
    });
    // Also update editingBlock if it's the same block being edited
    if (editingBlock && editingBlock.id === updatedBlock.id) {
      setEditingBlock(updatedBlock);
    }
  };

  const deleteBlock = (id: string) => {
    setTemplate({
      ...template,
      blocks: template.blocks.filter(b => b.id !== id),
    });
    setEditingBlock(null);
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTemplate({ ...template, logoUrl: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderBlockContent = (block: EmailBlock, useDefaultValues = false) => {
    return renderEmailBlockPreview(block, template, {
      resolveText: useDefaultValues ? replaceParametersWithDefaults : undefined,
    });
    const getContent = (content: string) => useDefaultValues ? replaceParametersWithDefaults(content) : content;
    
    switch (block.type) {
      case 'header':
        return (
          <h2
            style={{
              fontSize: block.styles.fontSize || '24px',
              fontFamily: block.styles.fontFamily || 'Arial, sans-serif',
              fontWeight: block.styles.fontWeight || 'bold',
              color: block.styles.color || '#1f2937',
              textAlign: block.styles.textAlign || 'left',
              margin: 0,
            }}
          >
            {getContent(block.content) || 'Header Text'}
          </h2>
        );
      case 'text':
        return (
          <p
            style={{
              fontSize: block.styles.fontSize || '16px',
              fontFamily: block.styles.fontFamily || 'Arial, sans-serif',
              fontWeight: block.styles.fontWeight || 'normal',
              fontStyle: block.styles.fontStyle || 'normal',
              textDecoration: block.styles.textDecoration || 'none',
              color: block.styles.color || '#4b5563',
              textAlign: block.styles.textAlign || 'left',
              margin: 0,
              lineHeight: '1.6',
            }}
          >
            {getContent(block.content) || 'Your text here...'}
          </p>
        );
      case 'image':
        return block.styles.imageUrl ? (
          <img
            src={block.styles.imageUrl}
            alt="Email content"
            style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
          />
        ) : (
          <div className="flex items-center justify-center h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded">
            <div className="text-center">
              <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Click edit to add image URL</p>
            </div>
          </div>
        );
      case 'button':
        return (
          <div style={{ textAlign: block.styles.textAlign || 'center' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '12px 32px',
                backgroundColor: block.styles.buttonColor || template.brandColor,
                color: '#ffffff',
                borderRadius: '6px',
                fontWeight: '600',
                fontSize: '16px',
              }}
            >
              {getContent(block.styles.buttonText || 'Click Here')}
            </span>
          </div>
        );
      case 'bulletList':
        const items = block.content.split('\n').filter(item => item.trim());
        return (
          <ul style={{ 
            margin: 0, 
            paddingLeft: '24px', 
            color: block.styles.color || '#4b5563',
            fontSize: block.styles.fontSize || '16px',
            fontFamily: block.styles.fontFamily || 'Arial, sans-serif',
            lineHeight: '1.6',
            listStyleType: block.styles.listStyleType || 'disc'
          }}>
            {items.length > 0 ? (
              items.map((item, i) => <li key={i} style={{ marginBottom: '8px' }}>{getContent(item)}</li>)
            ) : (
              <li>Bullet point 1</li>
            )}
          </ul>
        );
      case 'divider':
        return (
          <hr
            style={{
              border: 'none',
              borderTop: '2px solid #e5e7eb',
              margin: '16px 0',
            }}
          />
        );
      case 'spacer':
        return <div style={{ height: block.styles.height || '32px' }} />;
      default:
        return null;
    }
  };

  const generateHTML = (useDefaultValues = false) => {
    return buildEmailTemplateHtml(template, {
      resolveText: useDefaultValues ? replaceParametersWithDefaults : undefined,
    });
    const getContent = (content: string) => useDefaultValues ? replaceParametersWithDefaults(content) : content;
    const getSubject = (subject: string) => useDefaultValues ? replaceParametersWithDefaults(subject) : subject;
    
    const blocksHTML = template.blocks
      .map(block => {
        switch (block.type) {
          case 'header':
            return `<h2 style="font-size: ${block.styles.fontSize || '24px'}; font-family: ${
              block.styles.fontFamily || 'Arial, sans-serif'
            }; font-weight: ${
              block.styles.fontWeight || 'bold'
            }; color: ${block.styles.color || '#1f2937'}; text-align: ${
              block.styles.textAlign || 'left'
            }; margin: 0; padding: ${block.styles.padding || '16px'};">${getContent(block.content)}</h2>`;
          case 'text':
            return `<p style="font-size: ${block.styles.fontSize || '16px'}; font-family: ${
              block.styles.fontFamily || 'Arial, sans-serif'
            }; font-weight: ${
              block.styles.fontWeight || 'normal'
            }; font-style: ${block.styles.fontStyle || 'normal'}; text-decoration: ${
              block.styles.textDecoration || 'none'
            }; color: ${block.styles.color || '#4b5563'}; text-align: ${
              block.styles.textAlign || 'left'
            }; margin: 0; line-height: 1.6; padding: ${block.styles.padding || '16px'};">${
              getContent(block.content)
            }</p>`;
          case 'image':
            return block.styles.imageUrl
              ? `<div style="padding: ${block.styles.padding || '16px'};"><img src="${
                  block.styles.imageUrl
                }" alt="Email content" style="max-width: 100%; height: auto; display: block;"/></div>`
              : '';
          case 'button':
            return `<div style="text-align: ${block.styles.textAlign || 'center'}; padding: ${
              block.styles.padding || '16px'
            };"><a href="${getContent(block.styles.buttonLink || '#')}" style="display: inline-block; padding: 12px 32px; background-color: ${
              block.styles.buttonColor || template.brandColor
            }; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">${
              getContent(block.styles.buttonText || 'Click Here')
            }</a></div>`;
          case 'bulletList':
            const items = block.content.split('\n').filter(item => item.trim());
            return `<ul style="margin: 0; padding-left: 24px; padding-top: 16px; padding-bottom: 16px; color: ${
              block.styles.color || '#4b5563'
            }; font-size: ${block.styles.fontSize || '16px'}; font-family: ${
              block.styles.fontFamily || 'Arial, sans-serif'
            }; line-height: 1.6; list-style-type: ${block.styles.listStyleType || 'disc'};">${items
              .map(item => `<li style="margin-bottom: 8px;">${getContent(item)}</li>`)
              .join('')}</ul>`;
          case 'divider':
            return `<hr style="border: none; border-top: 2px solid #e5e7eb; margin: 16px 0;"/>`;
          case 'spacer':
            return `<div style="height: ${block.styles.height || '32px'};"></div>`;
          default:
            return '';
        }
      })
      .join('\n');

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${getSubject(template.subject)}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          ${
            template.logoUrl
              ? `<tr><td style="padding: 32px; text-align: center; border-bottom: 3px solid ${template.brandColor};"><img src="${template.logoUrl}" alt="Company Logo" style="max-width: 200px; height: auto;"/></td></tr>`
              : ''
          }
          <tr>
            <td style="padding: 32px;">
              ${blocksHTML}
            </td>
          </tr>
          <tr>
            <td style="padding: 24px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280;">
              <p style="margin: 0;">This is an automated message from the Regulatory Reporting System.</p>
              <p style="margin: 8px 0 0 0;">© ${new Date().getFullYear()} All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  };

  const downloadHTML = () => {
    const html = generateHTML();
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.name.replace(/\s+/g, '_')}.html`;
    a.click();
  };

  const safeLogoUrl = getSafeTemplateImageUrl(template.logoUrl);

  const loadPresetTemplate = (preset: 'professional' | 'minimal' | 'colorful') => {
    const presets = {
      professional: [
        {
          id: 'block-1',
          type: 'header' as const,
          content: 'Approval Required',
          styles: { fontSize: '28px', fontWeight: 'bold' as const, color: '#1f2937', padding: '0 0 16px 0' },
        },
        {
          id: 'block-2',
          type: 'text' as const,
          content: 'Hello {{APPROVER_NAME}},',
          styles: { fontSize: '16px', padding: '0 0 16px 0' },
        },
        {
          id: 'block-3',
          type: 'text' as const,
          content: 'You have been assigned to review and approve the following regulatory submission:',
          styles: { fontSize: '16px', padding: '0 0 24px 0' },
        },
        {
          id: 'block-4',
          type: 'bulletList' as const,
          content: '📊 Report: {{REPORT_NAME}}\n📅 Reporting Period: {{PERIOD}}\n🏢 Payor/State: {{PAYOR}} - {{STATE}}\n⏰ Due Date: {{DUE_DATE}}',
          styles: { fontSize: '16px', padding: '0 0 24px 0', color: '#374151' },
        },
        {
          id: 'block-5',
          type: 'button' as const,
          content: '',
          styles: {
            buttonText: 'Review & Approve',
            buttonLink: '{{APPROVAL_LINK}}',
            buttonColor: template.brandColor,
            padding: '0 0 24px 0',
          },
        },
        {
          id: 'block-6',
          type: 'divider' as const,
          content: '',
          styles: {},
        },
        {
          id: 'block-7',
          type: 'text' as const,
          content: 'If you have any questions or concerns, please contact the regulatory team.',
          styles: { fontSize: '14px', color: '#6b7280', padding: '16px 0 0 0' },
        },
      ],
      minimal: [
        {
          id: 'block-1',
          type: 'text' as const,
          content: 'Hi {{APPROVER_NAME}},',
          styles: { fontSize: '16px', fontWeight: 'bold' as const, padding: '0 0 16px 0' },
        },
        {
          id: 'block-2',
          type: 'text' as const,
          content: 'Please review {{REPORT_NAME}} for {{PERIOD}}.',
          styles: { fontSize: '16px', padding: '0 0 16px 0' },
        },
        {
          id: 'block-3',
          type: 'button' as const,
          content: '',
          styles: { buttonText: 'Approve', buttonLink: '{{APPROVAL_LINK}}', buttonColor: template.brandColor },
        },
      ],
      colorful: [
        {
          id: 'block-1',
          type: 'header' as const,
          content: '✨ Action Required ✨',
          styles: {
            fontSize: '32px',
            fontWeight: 'bold' as const,
            color: '#ffffff',
            backgroundColor: template.brandColor,
            textAlign: 'center' as const,
            padding: '24px',
          },
        },
        {
          id: 'block-2',
          type: 'spacer' as const,
          content: '',
          styles: { height: '24px' },
        },
        {
          id: 'block-3',
          type: 'text' as const,
          content: 'Hello {{APPROVER_NAME}}! 👋',
          styles: { fontSize: '18px', fontWeight: 'bold' as const, padding: '0 0 16px 0' },
        },
        {
          id: 'block-4',
          type: 'text' as const,
          content: 'Your expertise is needed for:',
          styles: { fontSize: '16px', padding: '0 0 16px 0' },
        },
        {
          id: 'block-5',
          type: 'bulletList' as const,
          content: '📊 {{REPORT_NAME}}\n📅 Period: {{PERIOD}}\n⏰ Due: {{DUE_DATE}}',
          styles: { padding: '0 0 24px 0' },
        },
        {
          id: 'block-6',
          type: 'button' as const,
          content: '',
          styles: {
            buttonText: '🚀 Review Now',
            buttonLink: '{{APPROVAL_LINK}}',
            buttonColor: '#f59e0b',
            padding: '0',
          },
        },
      ],
    };

    setTemplate({ ...template, blocks: presets[preset] });
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between gap-4 flex-wrap">
        {/* Left: Template Info */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="flex-1 max-w-xs">
            <input
              type="text"
              value={template.name}
              onChange={(e) => setTemplate({ ...template, name: e.target.value })}
              className="w-full px-3 py-2 text-sm font-medium border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              placeholder="Template Name"
            />
          </div>
          
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowSettings(!showSettings);
            }}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 flex items-center gap-2 text-sm"
          >
            <Palette className="w-4 h-4" />
            Settings
            {showSettings ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Center: Quick Start */}
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-medium text-gray-700">Quick Start:</span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              loadPresetTemplate('professional');
            }}
            className="px-3 py-1.5 bg-blue-50 border border-blue-300 text-blue-700 rounded text-xs hover:bg-blue-100"
          >
            Professional
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              loadPresetTemplate('minimal');
            }}
            className="px-3 py-1.5 bg-gray-50 border border-gray-300 text-gray-700 rounded text-xs hover:bg-gray-100"
          >
            Minimal
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              loadPresetTemplate('colorful');
            }}
            className="px-3 py-1.5 bg-purple-50 border border-purple-300 text-purple-700 rounded text-xs hover:bg-purple-100"
          >
            Colorful
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowPreview(!showPreview);
            }}
            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 text-sm"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              downloadHTML();
            }}
            className="px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onSave(template);
            }}
            className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 font-medium text-sm"
          >
            <Save className="w-4 h-4" />
            Save Template
          </button>
        </div>
      </div>

      {/* Collapsible Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email Subject</label>
              <input
                type="text"
                value={template.subject}
                onChange={(e) => setTemplate({ ...template, subject: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Brand Logo</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              {safeLogoUrl ? (
                <div className="flex items-center gap-2">
                  <img src={safeLogoUrl} alt="Logo" className="h-10 border rounded" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setTemplate({ ...template, logoUrl: '' });
                    }}
                    className="p-1.5 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }}
                  className="px-3 py-2 border-2 border-dashed border-gray-300 rounded-md text-xs text-gray-600 hover:border-[#2d8b5f] hover:text-[#2d8b5f] flex items-center gap-2"
                >
                  <Upload className="w-3 h-3" />
                  Upload
                </button>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Brand Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={template.brandColor}
                  onChange={(e) => setTemplate({ ...template, brandColor: e.target.value })}
                  className="w-10 h-10 rounded border border-gray-300"
                />
                <input
                  type="text"
                  value={template.brandColor}
                  onChange={(e) => setTemplate({ ...template, brandColor: e.target.value })}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Blocks Toolbar */}
      <div className="bg-white rounded-lg shadow-sm p-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Plus className="w-4 h-4 text-[#2d8b5f]" />
            Add Block:
          </div>
          {BLOCK_TYPES.map(({ type, icon: Icon, label, color }) => (
            <button
              key={type}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                addBlock(type);
              }}
              className={`px-3 py-1.5 ${color} border rounded-md text-xs font-medium hover:opacity-80 flex items-center gap-1.5`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex gap-4">
        {/* Canvas - Takes majority of space */}
        <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#2d8b5f]" />
              Email Canvas
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveView('design');
                }}
                className={`px-3 py-1.5 text-sm rounded-md ${
                  activeView === 'design' ? 'bg-[#2d8b5f] text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                Design
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveView('html');
                }}
                className={`px-3 py-1.5 text-sm rounded-md flex items-center gap-1 ${
                  activeView === 'html' ? 'bg-[#2d8b5f] text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                <Code className="w-3 h-3" />
                HTML
              </button>
            </div>
          </div>

          {activeView === 'design' ? (
            <div className="space-y-3 max-h-[calc(100vh-450px)] overflow-y-auto pr-2">
              {safeLogoUrl && (
                <div className="border-b-4 pb-4 text-center" style={{ borderColor: template.brandColor }}>
                  <img src={safeLogoUrl} alt="Logo" className="max-h-16 mx-auto" />
                </div>
              )}

              {template.blocks.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                  <Mail className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Your email is empty</p>
                  <p className="text-sm text-gray-500">Add blocks using the toolbar above</p>
                </div>
              ) : (
                template.blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className={`group relative border-2 rounded-lg hover:border-blue-400 transition-all cursor-pointer ${
                      editingBlock?.id === block.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
                    }`}
                    style={{
                      padding: block.styles.padding || '16px',
                      backgroundColor: block.styles.backgroundColor || 'transparent',
                    }}
                    onClick={() => setEditingBlock(block)}
                  >
                    {/* Controls */}
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          moveBlockUp(index);
                        }}
                        disabled={index === 0}
                        className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-30 text-xs"
                        title="Move Up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          moveBlockDown(index);
                        }}
                        disabled={index === template.blocks.length - 1}
                        className="p-1 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-30 text-xs"
                        title="Move Down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteBlock(block.id);
                        }}
                        className="p-1 bg-red-600 text-white rounded hover:bg-red-700"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Block Content */}
                    <div>{renderBlockContent(block, false)}</div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto max-h-[calc(100vh-450px)] overflow-y-auto">
              <pre className="text-xs font-mono whitespace-pre-wrap">{generateHTML(false)}</pre>
            </div>
          )}
        </div>

        {/* Block Settings Panel - Only shows when a block is selected */}
        {editingBlock && (
          <div className="w-80 bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-4 pb-3 border-b">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#2d8b5f]" />
                <span className="capitalize">{editingBlock.type}</span>
              </h3>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setEditingBlock(null);
                }}
                className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 hover:bg-gray-100 rounded"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 max-h-[calc(100vh-500px)] overflow-y-auto pr-2">
              {/* Content */}
              {editingBlock.type !== 'divider' && editingBlock.type !== 'spacer' && editingBlock.type !== 'image' && editingBlock.type !== 'button' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-gray-700">
                      {editingBlock.type === 'bulletList' ? 'List Items (one per line)' : 'Content'}
                    </label>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowParameterPicker(!showParameterPicker);
                      }}
                      className="text-xs text-[#2d8b5f] hover:text-[#3d9b6f] flex items-center gap-1 font-medium"
                    >
                      <Variable className="w-3 h-3" />
                      Insert Variable
                    </button>
                  </div>
                  
                  {/* Parameter Picker Dropdown */}
                  {showParameterPicker && (
                    <div className="mb-2 p-2 bg-gray-50 border border-gray-300 rounded-md max-h-48 overflow-y-auto">
                      <div className="text-xs font-medium text-gray-700 mb-2">Click to insert:</div>
                      <div className="space-y-1">
                        {EMAIL_PARAMETERS.map(({ placeholder, description, defaultValue }) => (
                          <button
                            key={placeholder}
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              insertParameter(placeholder);
                            }}
                            className="w-full text-left px-2 py-1.5 text-xs bg-white hover:bg-blue-50 border border-gray-200 rounded flex justify-between items-center group"
                          >
                            <div>
                              <div className="font-mono text-blue-600 font-medium">{placeholder}</div>
                              <div className="text-gray-500 text-xs">{description}</div>
                            </div>
                            <div className="text-xs text-gray-400 group-hover:text-gray-600">
                              e.g., {defaultValue}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="relative">
                    <textarea
                      ref={contentTextareaRef}
                      value={editingBlock.content}
                      onChange={(e) => updateBlock({ ...editingBlock, content: e.target.value })}
                      rows={editingBlock.type === 'bulletList' ? 5 : 3}
                      className="w-full px-3 py-2 text-sm border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] bg-transparent relative z-10"
                      placeholder={editingBlock.type === 'bulletList' ? 'Enter list items (one per line)\nExample:\nReport: {{REPORT_NAME}}\nPeriod: {{PERIOD}}' : 'Enter your text here...'}
                      style={{ 
                        fontFamily: 'Consolas, Monaco, monospace', 
                        resize: 'vertical',
                        color: 'transparent',
                        caretColor: 'black'
                      }}
                    />
                    <div 
                      className="absolute inset-0 px-3 py-2 text-sm pointer-events-none overflow-hidden rounded-md"
                      style={{ 
                        fontFamily: 'Consolas, Monaco, monospace',
                        whiteSpace: 'pre-wrap',
                        wordWrap: 'break-word',
                        lineHeight: '1.5'
                      }}
                    >
                      {editingBlock.content ? (
                        editingBlock.content.split(/(\{\{[A-Z_]+\}\})/g).map((part, i) => {
                          // Check if it's a valid parameter from our predefined list
                          if (part.match(/^\{\{[A-Z_]+\}\}$/) && isValidParameter(part)) {
                            return (
                              <span key={i} className="bg-yellow-200 text-gray-900 rounded px-0.5">
                                {part}
                              </span>
                            );
                          }
                          return <span key={i} className="text-gray-900">{part}</span>;
                        })
                      ) : (
                        <span className="text-gray-400">
                          {editingBlock.type === 'bulletList' ? 'Enter list items (one per line)\nExample:\nReport: {{REPORT_NAME}}\nPeriod: {{PERIOD}}' : 'Enter your text here...'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs mt-2 text-gray-500 flex items-center gap-1">
                    💡 Use the Insert Variable button • Valid format: {'{{'}&nbsp;UPPERCASE_NAME&nbsp;{'}}'}
                    {(() => {
                      const matches = editingBlock.content.match(/\{\{[A-Z_]+\}\}/g);
                      if (matches) {
                        const validCount = matches.filter(m => {
                          return isValidParameter(m);
                        }).length;
                        if (validCount > 0) {
                          return (
                            <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-semibold">
                              {validCount} valid parameter(s)
                            </span>
                          );
                        }
                      }
                      return null;
                    })()}
                  </div>
                </div>
              )}

              {/* Button Settings */}
              {editingBlock.type === 'button' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Button Text</label>
                    <input
                      type="text"
                      value={editingBlock.styles.buttonText || ''}
                      onChange={(e) =>
                        updateBlock({
                          ...editingBlock,
                          styles: { ...editingBlock.styles, buttonText: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Button Link</label>
                    <input
                      type="text"
                      value={editingBlock.styles.buttonLink || ''}
                      onChange={(e) =>
                        updateBlock({
                          ...editingBlock,
                          styles: { ...editingBlock.styles, buttonLink: e.target.value },
                        })
                      }
                      placeholder="{{APPROVAL_LINK}}"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Button Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editingBlock.styles.buttonColor || template.brandColor}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, buttonColor: e.target.value },
                          })
                        }
                        className="w-10 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={editingBlock.styles.buttonColor || template.brandColor}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, buttonColor: e.target.value },
                          })
                        }
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Image Settings */}
              {editingBlock.type === 'image' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={editingBlock.styles.imageUrl || ''}
                    onChange={(e) =>
                      updateBlock({
                        ...editingBlock,
                        styles: { ...editingBlock.styles, imageUrl: e.target.value },
                      })
                    }
                    placeholder="https://example.com/image.png"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
              )}

              {/* Spacer Height */}
              {editingBlock.type === 'spacer' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Height</label>
                  <input
                    type="text"
                    value={editingBlock.styles.height || '32px'}
                    onChange={(e) =>
                      updateBlock({
                        ...editingBlock,
                        styles: { ...editingBlock.styles, height: e.target.value },
                      })
                    }
                    placeholder="32px"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
              )}

              {/* Bullet List Style */}
              {editingBlock.type === 'bulletList' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Bullet Style</label>
                  <select
                    value={editingBlock.styles.listStyleType || 'disc'}
                    onChange={(e) =>
                      updateBlock({
                        ...editingBlock,
                        styles: { ...editingBlock.styles, listStyleType: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    <option value="disc">● Filled Circle (disc)</option>
                    <option value="circle">○ Empty Circle (circle)</option>
                    <option value="square">■ Square (square)</option>
                    <option value="decimal">1. Numbers (1, 2, 3)</option>
                    <option value="lower-alpha">a. Lowercase Letters (a, b, c)</option>
                    <option value="upper-alpha">A. Uppercase Letters (A, B, C)</option>
                    <option value="lower-roman">i. Lowercase Roman (i, ii, iii)</option>
                    <option value="upper-roman">I. Uppercase Roman (I, II, III)</option>
                    <option value="none">No Bullet/Number</option>
                  </select>
                </div>
              )}

              {/* Text Formatting */}
              {(editingBlock.type === 'header' || editingBlock.type === 'text' || editingBlock.type === 'bulletList') && (
                <>
                  {/* Bold/Italic/Underline only for header and text */}
                  {(editingBlock.type === 'header' || editingBlock.type === 'text') && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-2">Text Style</label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            updateBlock({
                              ...editingBlock,
                              styles: {
                                ...editingBlock.styles,
                                fontWeight: editingBlock.styles.fontWeight === 'bold' ? 'normal' : 'bold',
                              },
                            });
                          }}
                          className={`flex-1 px-3 py-2 border rounded-md ${
                            editingBlock.styles.fontWeight === 'bold'
                              ? 'bg-[#2d8b5f] text-white border-[#2d8b5f]'
                              : 'bg-white text-gray-700 border-gray-300'
                          }`}
                        >
                          <Bold className="w-4 h-4 mx-auto" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            updateBlock({
                              ...editingBlock,
                              styles: {
                                ...editingBlock.styles,
                                fontStyle: editingBlock.styles.fontStyle === 'italic' ? 'normal' : 'italic',
                              },
                            });
                          }}
                          className={`flex-1 px-3 py-2 border rounded-md ${
                            editingBlock.styles.fontStyle === 'italic'
                              ? 'bg-[#2d8b5f] text-white border-[#2d8b5f]'
                              : 'bg-white text-gray-700 border-gray-300'
                          }`}
                        >
                          <Italic className="w-4 h-4 mx-auto" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            updateBlock({
                              ...editingBlock,
                              styles: {
                                ...editingBlock.styles,
                                textDecoration:
                                  editingBlock.styles.textDecoration === 'underline' ? 'none' : 'underline',
                              },
                            });
                          }}
                          className={`flex-1 px-3 py-2 border rounded-md ${
                            editingBlock.styles.textDecoration === 'underline'
                              ? 'bg-[#2d8b5f] text-white border-[#2d8b5f]'
                              : 'bg-white text-gray-700 border-gray-300'
                          }`}
                        >
                          <Underline className="w-4 h-4 mx-auto" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Font Family</label>
                    <select
                      value={editingBlock.styles.fontFamily || 'Arial, sans-serif'}
                      onChange={(e) =>
                        updateBlock({
                          ...editingBlock,
                          styles: { ...editingBlock.styles, fontFamily: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      {FONT_FAMILIES.map(({ value, label }) => (
                        <option key={value} value={value} style={{ fontFamily: value }}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Font Size</label>
                    <div className="flex gap-2">
                      <select
                        value={editingBlock.styles.fontSize || '16px'}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, fontSize: e.target.value },
                          })
                        }
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      >
                        <option value="10px">10px - Caption</option>
                        <option value="12px">12px - Small</option>
                        <option value="14px">14px - Body Small</option>
                        <option value="16px">16px - Body</option>
                        <option value="18px">18px - Body Large</option>
                        <option value="20px">20px - Subheading</option>
                        <option value="24px">24px - Heading</option>
                        <option value="28px">28px - Large Heading</option>
                        <option value="32px">32px - Title</option>
                        <option value="36px">36px - Large Title</option>
                        <option value="48px">48px - Hero</option>
                      </select>
                      <input
                        type="text"
                        value={editingBlock.styles.fontSize || '16px'}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, fontSize: e.target.value },
                          })
                        }
                        placeholder="16px"
                        className="w-20 px-2 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Text Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editingBlock.styles.color || '#4b5563'}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, color: e.target.value },
                          })
                        }
                        className="w-10 h-10 rounded border border-gray-300"
                      />
                      <input
                        type="text"
                        value={editingBlock.styles.color || '#4b5563'}
                        onChange={(e) =>
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, color: e.target.value },
                          })
                        }
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Alignment */}
              {(editingBlock.type === 'header' || editingBlock.type === 'text' || editingBlock.type === 'button' || editingBlock.type === 'bulletList') && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-2">Alignment</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['left', 'center', 'right'] as const).map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          updateBlock({
                            ...editingBlock,
                            styles: { ...editingBlock.styles, textAlign: align },
                          });
                        }}
                        className={`px-3 py-2 border rounded-md capitalize text-xs ${
                          editingBlock.styles.textAlign === align
                            ? 'bg-[#2d8b5f] text-white border-[#2d8b5f]'
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Background Color */}
              {editingBlock.type !== 'divider' && editingBlock.type !== 'spacer' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Background</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={editingBlock.styles.backgroundColor || '#ffffff'}
                      onChange={(e) =>
                        updateBlock({
                          ...editingBlock,
                          styles: { ...editingBlock.styles, backgroundColor: e.target.value },
                        })
                      }
                      className="w-10 h-10 rounded border border-gray-300"
                    />
                    <input
                      type="text"
                      value={editingBlock.styles.backgroundColor || 'transparent'}
                      onChange={(e) =>
                        updateBlock({
                          ...editingBlock,
                          styles: { ...editingBlock.styles, backgroundColor: e.target.value },
                        })
                      }
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                </div>
              )}

              {/* Padding */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Padding</label>
                <input
                  type="text"
                  value={editingBlock.styles.padding || '16px'}
                  onChange={(e) =>
                    updateBlock({
                      ...editingBlock,
                      styles: { ...editingBlock.styles, padding: e.target.value },
                    })
                  }
                  placeholder="16px"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-8" 
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.25)' }}
          onClick={() => setShowPreview(false)}
        >
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Email Preview (with Sample Data)</h3>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowPreview(false);
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Close
              </button>
            </div>
            <div className="p-8">
              {renderEmailTemplatePreview(template, {
                resolveText: replaceParametersWithDefaults,
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
