import { useState } from 'react';
import { Mail, Plus, Edit, Trash2, Copy, Star, Search } from 'lucide-react';
import { EmailTemplateDesigner } from '../components/EmailTemplateDesigner';

type EmailTemplate = {
  id: string;
  name: string;
  subject: string;
  logoUrl: string;
  brandColor: string;
  blocks: any[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};

// Default template
const DEFAULT_TEMPLATE: EmailTemplate = {
  id: 'TMPL-DEFAULT',
  name: 'Default Approval Request',
  subject: 'Approval Required: {{REPORT_NAME}} - {{PERIOD}}',
  logoUrl: '',
  brandColor: '#2d8b5f',
  isDefault: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  createdBy: 'System',
  blocks: [
    {
      id: 'block-1',
      type: 'header',
      content: 'Approval Required',
      styles: { fontSize: '28px', fontWeight: 'bold', color: '#1f2937', padding: '0 0 16px 0' },
    },
    {
      id: 'block-2',
      type: 'text',
      content: 'Hello {{APPROVER_NAME}},',
      styles: { fontSize: '16px', padding: '0 0 16px 0' },
    },
    {
      id: 'block-3',
      type: 'text',
      content: 'You have been assigned to review and approve the following regulatory submission:',
      styles: { fontSize: '16px', padding: '0 0 24px 0' },
    },
    {
      id: 'block-4',
      type: 'bulletList',
      content: '📊 Report: {{REPORT_NAME}}\n📅 Reporting Period: {{PERIOD}}\n🏢 Payor/State: {{PAYOR}} - {{STATE}}\n⏰ Due Date: {{DUE_DATE}}',
      styles: { fontSize: '16px', padding: '0 0 24px 0', color: '#374151' },
    },
    {
      id: 'block-5',
      type: 'button',
      content: '',
      styles: {
        buttonText: 'Review & Approve',
        buttonLink: '{{APPROVAL_LINK}}',
        buttonColor: '#2d8b5f',
        padding: '0 0 24px 0',
      },
    },
    {
      id: 'block-6',
      type: 'divider',
      content: '',
      styles: {},
    },
    {
      id: 'block-7',
      type: 'text',
      content: 'If you have any questions or concerns, please contact the regulatory team.',
      styles: { fontSize: '14px', color: '#6b7280', padding: '16px 0 0 0' },
    },
  ],
};

export function EmailTemplates() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([DEFAULT_TEMPLATE]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);

  const filteredTemplates = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveTemplate = (template: any) => {
    if (editingTemplate) {
      // Update existing
      setTemplates(
        templates.map((t) =>
          t.id === editingTemplate.id
            ? {
                ...template,
                id: editingTemplate.id,
                isDefault: editingTemplate.isDefault,
                createdAt: editingTemplate.createdAt,
                updatedAt: new Date().toISOString(),
                createdBy: 'admin-1',
              }
            : t
        )
      );
      setEditingTemplate(null);
    } else {
      // Create new
      const newTemplate: EmailTemplate = {
        ...template,
        id: `TMPL-${Date.now()}`,
        isDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'admin-1',
      };
      setTemplates([...templates, newTemplate]);
      setIsCreating(false);
    }
  };

  const handleDuplicate = (template: EmailTemplate) => {
    const duplicated: EmailTemplate = {
      ...template,
      id: `TMPL-${Date.now()}`,
      name: `${template.name} (Copy)`,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'admin-1',
    };
    setTemplates([...templates, duplicated]);
  };

  const handleDelete = (id: string) => {
    if (templates.find((t) => t.id === id)?.isDefault) {
      alert('Cannot delete the default template');
      return;
    }
    if (confirm('Are you sure you want to delete this email template?')) {
      setTemplates(templates.filter((t) => t.id !== id));
    }
  };

  const handleSetDefault = (id: string) => {
    setTemplates(
      templates.map((t) => ({
        ...t,
        isDefault: t.id === id,
      }))
    );
  };

  if (isCreating || editingTemplate) {
    return (
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {editingTemplate ? 'Edit Email Template' : 'Create Email Template'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Design professional email templates for approval requests
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsCreating(false);
              setEditingTemplate(null);
            }}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>

        <EmailTemplateDesigner
          initialTemplate={editingTemplate || undefined}
          onSave={handleSaveTemplate}
        />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Email Templates</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage email templates for approval requests and notifications
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Template
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates by name or subject..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
          />
        </div>
      </div>

      {/* Template Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Preview Header */}
            <div
              className="h-32 p-4 flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${template.brandColor} 0%, ${template.brandColor}dd 100%)`,
              }}
            >
              <Mail className="w-12 h-12 text-white opacity-80" />
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                  {template.name}
                  {template.isDefault && (
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  )}
                </h3>
              </div>

              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{template.subject}</p>

              <div className="text-xs text-gray-500 mb-4">
                <p>Created: {new Date(template.createdAt).toLocaleDateString()}</p>
                <p>By: {template.createdBy}</p>
                <p>Blocks: {template.blocks.length}</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(template)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center justify-center gap-1"
                >
                  <Edit className="w-3 h-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicate(template)}
                  className="px-3 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                  title="Duplicate"
                >
                  <Copy className="w-3 h-3" />
                </button>
                {!template.isDefault && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSetDefault(template.id)}
                      className="px-3 py-2 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700"
                      title="Set as Default"
                    >
                      <Star className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(template.id)}
                      className="px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
          <Mail className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No templates found</p>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search or create a new template</p>
        </div>
      )}

      {/* Available Variables Info */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-bold text-blue-900 mb-2">Available Template Variables</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{APPROVER_NAME}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Approver's name</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{REPORT_NAME}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Report name</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{PERIOD}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Reporting period</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{PAYOR}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Payor name</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{STATE}}'}</code>
            <p className="text-xs text-blue-600 mt-1">State</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{DUE_DATE}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Due date</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{APPROVAL_LINK}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Approval link</p>
          </div>
          <div>
            <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{'{{SUBMITTER}}'}</code>
            <p className="text-xs text-blue-600 mt-1">Submitter name</p>
          </div>
        </div>
      </div>
    </div>
  );
}
