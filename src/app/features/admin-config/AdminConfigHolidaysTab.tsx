/**
 * Breadcrumbs: src > app > features > admin-config > AdminConfigHolidaysTab
 * Purpose: Render holiday calendar administration outside the AdminConfig route file.
 * Public contract: Exports the holiday-calendar tab used by the AdminConfig page.
 */
import type { HolidayCalendarRecord } from "../../lib/rrlmsModels";
import type { HolidayFormState } from "./adminConfigModels";

type AdminConfigHolidaysTabProps = {
  holidayCalendars: HolidayCalendarRecord[];
  holidayForm: HolidayFormState;
  onCreate: () => Promise<void> | void;
  onHolidayFormChange: (form: HolidayFormState) => void;
};

export function AdminConfigHolidaysTab({
  holidayCalendars,
  holidayForm,
  onCreate,
  onHolidayFormChange,
}: AdminConfigHolidaysTabProps) {
  return (
    <div>
      <div className="mb-6">
        <p className="mb-4 text-sm text-gray-600">
          Configure holiday calendars by market or state so SLA calculations can
          exclude non-working days.
        </p>
        <div className="mb-4 grid grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Code (e.g., US_MN)"
            value={holidayForm.calendar_code}
            onChange={(event) =>
              onHolidayFormChange({
                ...holidayForm,
                calendar_code: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="text"
            placeholder="State"
            value={holidayForm.market_state}
            onChange={(event) =>
              onHolidayFormChange({
                ...holidayForm,
                market_state: event.target.value,
              })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="text"
            placeholder="Calendar Name"
            value={holidayForm.name}
            onChange={(event) =>
              onHolidayFormChange({ ...holidayForm, name: event.target.value })
            }
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <input
            type="date"
            value={holidayForm.holiday_date}
            onChange={(event) =>
              onHolidayFormChange({
                ...holidayForm,
                holiday_date: event.target.value,
              })
            }
            title="Holiday date"
             aria-label="Holiday date"
            className="rounded border border-gray-300 bg-gray-50 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
        </div>
        <button
          onClick={() => void onCreate()}
          className="rounded bg-[var(--primary)] px-4 py-2 text-white hover:bg-[color:var(--brand-header-start)]"
        >
          Create Calendar Entry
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
                State
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Dates
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-600">
                Holiday Dates
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {holidayCalendars.map((calendar) => (
              <tr
                key={`${calendar.code}-${calendar.marketState}-${calendar.name}`}
                className="hover:bg-gray-50"
              >
                <td className="px-4 py-3 text-sm text-gray-700">
                  {calendar.code}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {calendar.marketState}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {calendar.name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {calendar.dates}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {calendar.holidayDates.join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
