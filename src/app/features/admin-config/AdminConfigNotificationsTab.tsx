/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigNotificationsTab
 * Purpose: Render notification-rule and delivery-status administration outside the AdminConfig route file.
 * Public contract: Exports the notifications tab used by the AdminConfig page.
 */
import type {
  NotificationEventRecord,
  NotificationRuleRecord,
} from "../../lib/rrlmsModels";
import type { NotificationFormState } from "./adminConfigModels";

type AdminConfigNotificationsTabProps = {
  notificationChannels: string[];
  notificationEvents: NotificationEventRecord[];
  notificationForm: NotificationFormState;
  notificationRules: NotificationRuleRecord[];
  notificationTriggers: string[];
  onCreate: () => Promise<void> | void;
  onNotificationFormChange: (form: NotificationFormState) => void;
};

export function AdminConfigNotificationsTab({
  notificationChannels,
  notificationEvents,
  notificationForm,
  notificationRules,
  notificationTriggers,
  onCreate,
  onNotificationFormChange,
}: AdminConfigNotificationsTabProps) {
  return (
    <div>
      <div className="mb-6">
        <p className="mb-4 text-sm text-gray-600">
          Configure notification rules to alert users about important
          submission, task, and approval events.
        </p>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Rule Code"
            value={notificationForm.code}
            onChange={(event) =>
              onNotificationFormChange({
                ...notificationForm,
                code: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <select
            value={notificationForm.trigger_event}
            onChange={(event) =>
              onNotificationFormChange({
                ...notificationForm,
                trigger_event: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Select trigger event"
            aria-label="Select trigger event"
          >
            {notificationTriggers.map((trigger) => (
              <option key={trigger} value={trigger}>
                {trigger}
              </option>
            ))}
          </select>
          <select
            value={notificationForm.channel}
            onChange={(event) =>
              onNotificationFormChange({
                ...notificationForm,
                channel: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            title="Select notification channel"
            aria-label="Select notification channel"
          >
            {notificationChannels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Recipients (comma-separated)"
            value={notificationForm.recipients}
            onChange={(event) =>
              onNotificationFormChange({
                ...notificationForm,
                recipients: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <button
          onClick={() => void onCreate()}
          className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Create Rule
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Code
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Trigger
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Channel
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Recipients
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {notificationRules.map((rule) => (
              <tr key={rule.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">{rule.code}</td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {rule.trigger}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {rule.channel}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {rule.recipients}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
          <h4 className="font-semibold text-gray-800">
            Notification Delivery Status
          </h4>
        </div>
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Trigger
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Channel
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Attempts
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Related Entity
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Created
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {notificationEvents.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.trigger}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.channel}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.status}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.attempts}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.relatedEntity}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {event.createdAt}
                </td>
              </tr>
            ))}
            {notificationEvents.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-6 text-center text-sm text-gray-500"
                >
                  No notification events have been queued yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
