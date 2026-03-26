/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigTabs
 * Purpose: Render the AdminConfig tab navigation while keeping tab metadata in one reusable feature component.
 * Public contract: Exports the tab strip used by the route-level AdminConfig page.
 */
import { ADMIN_CONFIG_TABS, type TabType } from "./adminConfigModels";

type AdminConfigTabsProps = {
  activeTab: TabType;
  onChange: (tab: TabType) => void;
};

export function AdminConfigTabs({ activeTab, onChange }: AdminConfigTabsProps) {
  return (
    <nav className="flex -mb-px">
      {ADMIN_CONFIG_TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`border-b-2 px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? "border-[var(--primary)] text-[var(--primary)]"
              : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
