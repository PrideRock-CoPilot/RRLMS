/**
 * Breadcrumbs: src > app > features > report-catalog > report catalog date picker
 * Purpose: Render a reusable calendar-backed date input for report catalog editors.
 * Public contract: Exports the date-picker field used by layout and schedule forms.
 */
import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';


type ReportCatalogDatePickerProps = {
  value: Date | null;
  onChange: (date: Date | null) => void;
  label: string;
};


export function ReportCatalogDatePicker({
  value,
  onChange,
  label,
}: ReportCatalogDatePickerProps) {
  const [inputValue, setInputValue] = useState(value ? format(value, 'MM/dd/yyyy') : '');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      setInputValue(format(value, 'MM/dd/yyyy'));
      return;
    }
    setInputValue('');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);

    const parts = nextValue.split('/');
    if (parts.length !== 3) {
      return;
    }

    const month = Number.parseInt(parts[0], 10) - 1;
    const day = Number.parseInt(parts[1], 10);
    const year = Number.parseInt(parts[2], 10);
    if (Number.isNaN(month) || Number.isNaN(day) || Number.isNaN(year)) {
      return;
    }

    const parsedDate = new Date(year, month, day);
    if (parsedDate.getMonth() === month) {
      onChange(parsedDate);
    }
  };

  return (
    <div className="relative" ref={wrapperRef}>
      {/* Section: input field */}
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder="mm/dd/yyyy"
          className="w-full rounded-md border border-gray-300 px-4 py-2.5 pr-10 focus:border-[var(--ring)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600"
          title={`Select ${label}`}
          aria-label={`Select ${label}`}
        >
          <CalendarIcon className="h-5 w-5" />
        </button>
      </div>
      {/* Section: calendar popover */}
      {isOpen && (
        <div className="absolute z-50 mt-2 rounded-lg border-2 border-gray-300 bg-white p-4 shadow-xl">
          <DayPicker
            mode="single"
            selected={value || undefined}
            onSelect={(date) => {
              onChange(date || null);
              if (date) {
                setInputValue(format(date, 'MM/dd/yyyy'));
              }
              setIsOpen(false);
            }}
            className="rdp-custom"
          />
        </div>
      )}
    </div>
  );
}
