import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { ChevronDown, CircleAlert, CircleCheck, Landmark, Leaf, Mountain, Music, ShoppingBag, Sunset, UtensilsCrossed } from "lucide-react";
import type { ReactNode } from "react";
import type {
  TripFormValues,
  TravelStyle,
  Accommodation,
  DailyPace,
  Interest,
  Currency,
} from "../types/trip";

export type PlanStatus = "idle" | "loading" | "success" | "error";

interface TripGoalFormProps {
  onSubmit: (values: TripFormValues) => void;
  /** Planning request state, owned by the parent. */
  status?: PlanStatus;
  /** Message shown with the success or error notice. */
  statusMessage?: string;
  /** "mock" / "live" when the engine answered /health, else null. */
  engineMode?: string | null;
}

const DEFAULT_VALUES: TripFormValues = {
  destination: "",
  departureCity: "",
  departureDate: "",
  returnDate: "",
  flexibleDates: false,
  travelers: 1,
  budget: "",
  currency: "USD",
  travelStyle: "balanced",
  accommodation: "hotel",
  interests: [],
  dailyPace: "balanced",
  accessibilityNeeds: "",
  specialRequests: "",
};

const CURRENCIES: Currency[] = ["USD", "EUR", "GBP", "JPY", "INR", "AUD", "CAD"];

const TRAVEL_STYLES: { value: TravelStyle; label: string }[] = [
  { value: "budget", label: "Budget" },
  { value: "balanced", label: "Balanced" },
  { value: "comfort", label: "Comfort" },
  { value: "luxury", label: "Luxury" },
];

const ACCOMMODATIONS: { value: Accommodation; label: string }[] = [
  { value: "hotel", label: "Hotel" },
  { value: "hostel", label: "Hostel" },
  { value: "apartment", label: "Apartment" },
  { value: "flexible", label: "Flexible" },
];

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const INTERESTS: { value: Interest; label: string; icon: ReactNode }[] = [
  { value: "culture", label: "Culture", icon: <Landmark {...ICON} /> },
  { value: "food", label: "Food", icon: <UtensilsCrossed {...ICON} /> },
  { value: "nature", label: "Nature", icon: <Leaf {...ICON} /> },
  { value: "adventure", label: "Adventure", icon: <Mountain {...ICON} /> },
  { value: "shopping", label: "Shopping", icon: <ShoppingBag {...ICON} /> },
  { value: "nightlife", label: "Nightlife", icon: <Music {...ICON} /> },
  { value: "relaxation", label: "Relaxation", icon: <Sunset {...ICON} /> },
];

const DAILY_PACES: { value: DailyPace; label: string; desc: string }[] = [
  { value: "relaxed", label: "Relaxed", desc: "1–2 activities/day" },
  { value: "balanced", label: "Balanced", desc: "3–4 activities/day" },
  { value: "packed", label: "Packed", desc: "5+ activities/day" },
];

/* ── Tiny shared sub-components ─────────────────────────────────── */

function FormSection({ title, first, children }: { title: string; first?: boolean; children: ReactNode }) {
  return (
    <fieldset className={first ? "" : "pt-7 mt-7"} style={first ? undefined : { borderTop: "1px solid var(--vs-fog)" }}>
      <legend className="sr-only">{title}</legend>
      {!first && (
        <h3 className="text-lg font-bold tracking-[-0.01em] mb-5" style={{ color: "var(--vs-forest)" }} aria-hidden="true">
          {title}
        </h3>
      )}
      {children}
    </fieldset>
  );
}

function FormField({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label}
        {required && (
          <span className="ml-0.5" style={{ color: "var(--vs-red)" }} aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm flex items-center gap-1.5" style={{ color: "var(--vs-red)" }} role="alert">
          <CircleAlert size={14} strokeWidth={2} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ── Segmented control (pill track, lime active) ─────────────────── */
function SegmentedControl<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="form-label" id={`${id}-label`}>
        {label}
      </p>
      <div className="segmented" role="radiogroup" aria-labelledby={`${id}-label`}>
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`seg-option${value === opt.value ? " active" : ""}`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Main form ──────────────────────────────────────────────────── */

interface ValidationErrors {
  destination?: string;
  departureCity?: string;
  departureDate?: string;
  returnDate?: string;
  travelers?: string;
  budget?: string;
}

export default function TripGoalForm({ onSubmit, status = "idle", statusMessage = "", engineMode = null }: TripGoalFormProps) {
  const [values, setValues] = useState<TripFormValues>(DEFAULT_VALUES);
  const [travelersText, setTravelersText] = useState(String(DEFAULT_VALUES.travelers));
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showMore, setShowMore] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function set<K extends keyof TripFormValues>(key: K, val: TripFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: val }));
    // Clear error on change and reset success state so user can re-submit
    if (submitted) setSubmitted(false);
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function handleText(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    set(name as keyof TripFormValues, value);
  }

  function toggleInterest(interest: Interest) {
    if (submitted) setSubmitted(false);
    setValues((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  }

  function validate(): ValidationErrors {
    const e: ValidationErrors = {};
    if (!values.destination.trim()) e.destination = "Destination is required.";
    if (!values.departureCity.trim()) e.departureCity = "Departure city is required.";
    if (!values.departureDate) e.departureDate = "Departure date is required.";
    if (!values.returnDate) {
      e.returnDate = "Return date is required.";
    } else if (values.departureDate && values.returnDate <= values.departureDate) {
      e.returnDate = "Return date must be after departure.";
    }
    if (values.travelers < 1) e.travelers = "At least 1 traveller required.";
    else if (values.travelers > 20) e.travelers = "At most 20 travellers.";
    if (!values.budget.trim()) {
      e.budget = "Budget is required.";
    } else if (isNaN(Number(values.budget))) {
      e.budget = "Budget must be a number.";
    } else if (values.budget.trim() && Number(values.budget) <= 0) {
      e.budget = "Budget must be greater than zero.";
    }
    return e;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitted(true);
    onSubmit(values);
  }

  const labelOf = <T extends string>(list: { value: T; label: string }[], v: T) => list.find((o) => o.value === v)?.label ?? v;
  const prefSummary = [
    `${labelOf(TRAVEL_STYLES, values.travelStyle)} style`,
    labelOf(ACCOMMODATIONS, values.accommodation),
    `${labelOf(DAILY_PACES, values.dailyPace)} pace`,
    values.interests.length
      ? values.interests.map((i) => labelOf(INTERESTS, i)).join(", ")
      : "no interests picked",
  ].join(" · ");

  const inv = (k: keyof ValidationErrors) =>
    errors[k] ? { "aria-invalid": true as const, "aria-describedby": `${k}-error` } : {};

  return (
    <form onSubmit={handleSubmit} aria-label="Trip planning form" noValidate>
      {/* ── The journey ─────────────────────────────────────────── */}
      <FormSection title="The journey" first>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
          <div className="sm:col-span-2">
            <FormField id="destination" label="Destination" required error={errors.destination}>
              <input
                id="destination"
                name="destination"
                type="text"
                placeholder="e.g. Kyoto, Japan"
                value={values.destination}
                onChange={handleText}
                className="form-input"
                autoComplete="off"
                spellCheck={false}
                aria-required="true"
                {...inv("destination")}
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField id="departureCity" label="Departure city or airport" required error={errors.departureCity}>
              <input
                id="departureCity"
                name="departureCity"
                type="text"
                placeholder="e.g. London Heathrow (LHR)"
                value={values.departureCity}
                onChange={handleText}
                className="form-input"
                autoComplete="off"
                spellCheck={false}
                aria-required="true"
                {...inv("departureCity")}
              />
            </FormField>
          </div>

          <FormField id="departureDate" label="Departure date" required error={errors.departureDate}>
            <input
              id="departureDate"
              name="departureDate"
              type="date"
              value={values.departureDate}
              onChange={handleText}
              className="form-input"
              aria-required="true"
              {...inv("departureDate")}
            />
          </FormField>

          <FormField id="returnDate" label="Return date" required error={errors.returnDate}>
            <input
              id="returnDate"
              name="returnDate"
              type="date"
              value={values.returnDate}
              onChange={handleText}
              className="form-input"
              aria-required="true"
              min={values.departureDate || undefined}
              {...inv("returnDate")}
            />
          </FormField>

          <FormField id="travelers" label="Travellers" required error={errors.travelers}>
            <input
              id="travelers"
              name="travelers"
              type="number"
              min={1}
              max={20}
              value={travelersText}
              onChange={(e) => {
                // Let the box be empty or mid-edit while typing; store the number once it is valid.
                setTravelersText(e.target.value);
                const n = parseInt(e.target.value, 10);
                if (n >= 1 && n <= 20) set("travelers", n);
              }}
              onBlur={() => {
                const n = Math.min(20, Math.max(1, parseInt(travelersText, 10) || values.travelers));
                setTravelersText(String(n));
                set("travelers", n);
              }}
              className="form-input"
              aria-required="true"
              {...inv("travelers")}
            />
          </FormField>

          <div className="flex items-center gap-3 sm:pt-7">
            <button
              type="button"
              role="switch"
              aria-checked={values.flexibleDates}
              id="flexibleDates"
              onClick={() => set("flexibleDates", !values.flexibleDates)}
              className="relative inline-flex items-center w-11 h-6 rounded-full transition-colors shrink-0"
              style={{
                backgroundColor: values.flexibleDates ? "var(--vs-forest)" : "var(--vs-pebble)",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <span
                className="absolute w-5 h-5 rounded-full transition-transform"
                style={{
                  background: values.flexibleDates ? "var(--vs-lime)" : "var(--vs-paper)",
                  transform: values.flexibleDates ? "translateX(22px)" : "translateX(2px)",
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />
            </button>
            <label htmlFor="flexibleDates" className="text-[0.9375rem] cursor-pointer" style={{ color: "var(--vs-charcoal)" }}>
              Flexible dates <span style={{ color: "var(--vs-slate)" }}>(±3 days)</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <FormField id="budget" label="Total budget" required error={errors.budget}>
              <div className="flex gap-2">
                <select
                  id="currency"
                  name="currency"
                  value={values.currency}
                  onChange={handleText}
                  className="form-input"
                  style={{ width: "auto", minWidth: "5.5rem" }}
                  aria-label="Currency"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  id="budget"
                  name="budget"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 3000"
                  value={values.budget}
                  onChange={handleText}
                  className="form-input flex-1 tabular"
                  aria-required="true"
                  {...inv("budget")}
                />
              </div>
            </FormField>
          </div>
        </div>
      </FormSection>

      {/* ── Preferences, behind one disclosure ─────────────────────── */}
      <div className="pt-5 mt-5" style={{ borderTop: "1px solid var(--vs-fog)" }}>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="w-full min-w-0 flex items-center justify-between gap-3 text-left"
          style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
          aria-expanded={showMore}
          aria-controls="trip-preferences"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold tracking-[-0.01em]" style={{ color: "var(--vs-forest)" }}>
              Style &amp; preferences
            </span>
            <span className="block text-sm truncate" style={{ color: "var(--vs-slate)" }}>{prefSummary}</span>
          </span>
          <span className="btn-secondary btn-sm shrink-0" aria-hidden="true">
            {showMore ? "Hide" : "Edit"}
            <ChevronDown size={15} style={{ transform: showMore ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
          </span>
        </button>

        {showMore && (
          <div id="trip-preferences" className="mt-6 grid grid-cols-1 gap-6">
            <SegmentedControl
              id="travelStyle"
              label="Travel style"
              options={TRAVEL_STYLES}
              value={values.travelStyle}
              onChange={(v) => set("travelStyle", v)}
            />
            <SegmentedControl
              id="accommodation"
              label="Accommodation"
              options={ACCOMMODATIONS}
              value={values.accommodation}
              onChange={(v) => set("accommodation", v)}
            />

            <div>
              <p className="form-label" id="interests-label">Interests</p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="interests-label">
                {INTERESTS.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    type="button"
                    role="checkbox"
                    aria-checked={values.interests.includes(value)}
                    onClick={() => toggleInterest(value)}
                    className="chip"
                  >
                    {icon}
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="form-label" id="pace-label">Daily pace</p>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="pace-label">
                {DAILY_PACES.map(({ value, label, desc }) => {
                  const on = values.dailyPace === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => set("dailyPace", value)}
                      className="text-left transition-colors"
                      style={{
                        borderRadius: "var(--radius-card)",
                        border: on ? "2px solid var(--vs-forest)" : "1px solid var(--vs-pebble)",
                        padding: on ? "11px" : "12px",
                        backgroundColor: on ? "var(--vs-mist)" : "var(--vs-paper)",
                        cursor: "pointer",
                      }}
                    >
                      <p className="text-[0.9375rem] font-semibold" style={{ color: "var(--vs-forest)" }}>{label}</p>
                      <p className="text-[0.8125rem] mt-0.5" style={{ color: "var(--vs-slate)" }}>{desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <FormField id="accessibilityNeeds" label="Accessibility requirements">
              <textarea
                id="accessibilityNeeds"
                name="accessibilityNeeds"
                rows={2}
                placeholder="e.g. Wheelchair accessible routes, hearing loop at venues…"
                value={values.accessibilityNeeds}
                onChange={handleText}
                className="form-input"
                style={{ resize: "vertical" }}
              />
            </FormField>
            <FormField id="specialRequests" label="Special requests or notes">
              <textarea
                id="specialRequests"
                name="specialRequests"
                rows={2}
                placeholder="e.g. Anniversary trip, surprise restaurant recommendations welcome"
                value={values.specialRequests}
                onChange={handleText}
                className="form-input"
                style={{ resize: "vertical" }}
              />
            </FormField>
          </div>
        )}
      </div>

      {/* ── Action ──────────────────────────────────────────────── */}
      <div className="pt-5">
        <button
          id="create-trip-btn"
          type="submit"
          className="btn-primary w-full"
          style={{ padding: "0.9375rem 1.5rem", fontSize: "1.0625rem" }}
          disabled={status === "loading"}
          aria-busy={status === "loading"}
        >
          {status === "loading" ? "Planning trip…" : "Create trip"}
        </button>

        {Object.keys(errors).length > 0 && (
          <p className="text-sm mt-3 flex items-center gap-1.5" style={{ color: "var(--vs-red)" }} role="alert">
            <CircleAlert size={14} strokeWidth={2} aria-hidden="true" />
            Please fix the highlighted fields before continuing.
          </p>
        )}
      </div>

      {submitted && (status === "success" || status === "error") && (
        <div
          className="mt-4 px-4 py-3 flex gap-3 items-start"
          style={{
            borderRadius: "var(--radius-card)",
            backgroundColor: status === "error" ? "var(--vs-red-wash)" : "var(--vs-mist)",
          }}
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {status === "error" ? (
            <CircleAlert size={18} strokeWidth={2} style={{ color: "var(--vs-red)", marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
          ) : (
            <CircleCheck size={18} strokeWidth={2} style={{ color: "var(--vs-forest)", marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
          )}
          <p className="text-[0.9375rem]" style={{ color: status === "error" ? "var(--vs-red)" : "var(--vs-forest)" }}>
            {statusMessage}
          </p>
        </div>
      )}

      {status !== "success" && status !== "error" && (
        <p className="mt-4 text-sm text-center" style={{ color: "var(--vs-slate)" }} role="note">
          {engineMode === "live"
            ? "Live mode: agents without API keys fall back to mock data. Nothing is booked without your approval."
            : "Agents run in mock mode. No bookings or payments are made."}
        </p>
      )}
    </form>
  );
}
