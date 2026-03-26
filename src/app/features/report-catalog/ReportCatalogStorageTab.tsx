/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog storage tab
 * Purpose: Render report-linked storage references without embedding storage form logic in the route page.
 * Public contract: Exports the storage tab used by the report catalog editor route.
 */
import { Link as LinkIcon, Plus, Trash2 } from 'lucide-react';

import type { StorageLink } from './reportCatalogFormModels';

type ReportCatalogStorageTabProps = {
  storageLinks: StorageLink[];
  onAddStorageLink: () => void;
  onUpdateStorageLink: (
    index: number,
    field: keyof StorageLink,
    value: string,
  ) => void;
  onRemoveStorageLink: (index: number) => void;
  onOpenStorageLink: (linkUrl: string) => void;
};

export function ReportCatalogStorageTab({
  storageLinks,
  onAddStorageLink,
  onUpdateStorageLink,
  onRemoveStorageLink,
  onOpenStorageLink,
}: ReportCatalogStorageTabProps) {
  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
      {/* Section: storage link list */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Storage & Document Links</h2>
          <p className="mt-1 text-sm text-gray-600">
            Add links to SharePoint, OneDrive, or other storage locations where reports are stored
          </p>
        </div>
        <button
          type="button"
          onClick={onAddStorageLink}
          className="flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-sm text-white hover:bg-[color:var(--brand-header-start)]"
        >
          <Plus className="h-4 w-4" />
          Add Link
        </button>
      </div>

      {storageLinks.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-12 text-center">
          <LinkIcon className="mx-auto mb-3 h-12 w-12 text-gray-400" />
          <p className="mb-4 text-gray-600">No storage links defined</p>
          <p className="mb-4 text-sm text-gray-500">
            Add links to document repositories and storage locations
          </p>
          <button
            type="button"
            onClick={onAddStorageLink}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
          >
            <Plus className="h-4 w-4" />
            Add First Link
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {storageLinks.map((link, index) => (
            <div key={link.id} className="rounded-lg border border-gray-200 bg-gray-50 p-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Link Name *
                  </label>
                  <input
                    type="text"
                    value={link.link_name}
                    onChange={(event) =>
                      onUpdateStorageLink(index, 'link_name', event.target.value)
                    }
                    placeholder="e.g., Report Archive - SharePoint"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Link Type *
                  </label>
                  <select
                    value={link.link_type}
                    onChange={(event) =>
                      onUpdateStorageLink(index, 'link_type', event.target.value)
                    }
                    title="Select storage link type"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  >
                    <option value="SHAREPOINT">SharePoint</option>
                    <option value="ONEDRIVE">OneDrive</option>
                    <option value="S3">AWS S3</option>
                    <option value="NETWORK_DRIVE">Network Drive</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    URL / Path *
                  </label>
                  <input
                    type="text"
                    value={link.link_url}
                    onChange={(event) =>
                      onUpdateStorageLink(index, 'link_url', event.target.value)
                    }
                    placeholder="https://company.sharepoint.com/..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-gray-600">
                    Description
                  </label>
                  <textarea
                    value={link.description}
                    onChange={(event) =>
                      onUpdateStorageLink(index, 'description', event.target.value)
                    }
                    rows={2}
                    placeholder="Brief description of what's stored here..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                <button
                  type="button"
                  onClick={() => onOpenStorageLink(link.link_url)}
                  disabled={!link.link_url}
                  className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 disabled:cursor-not-allowed disabled:text-gray-400"
                >
                  <LinkIcon className="h-3 w-3" />
                  Open Link
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveStorageLink(index)}
                  className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
