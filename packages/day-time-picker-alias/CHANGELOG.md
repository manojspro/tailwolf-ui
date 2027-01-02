# day-time-picker

## 1.0.0

### Major Changes

- Release v1.0.0 of DayTimePicker (`@tailwolf-ui/day-time-picker` and short alias `day-time-picker`) — TailWolf UI Milestone Package #10:
  - Zero-dependency (`8.32 KB` min+gzip) React 18/19 + Tailwind CSS v3/v4 Single Date, Dual-Month DateRange & 12h/24h Time Picker powered by DST-safe local tuple math and native `Intl.DateTimeFormat`.
  - Built-in live range hover preview, reverse-click start/end auto-swap, Month & Year jump dropdowns, same-day time clamping (`start <= end`), `minuteStep`, optional `showSeconds`, and smart Cancel/Apply `"confirm"` mode.
  - Built-in SaaS quick presets (`createDefaultPresets` + `indianFiscalYearPreset`), booking constraints (`minDate`, `maxDate`, `disableWeekends`, `disabledDates`, `minRangeDays`, `maxRangeDays`, `allowDisabledInRange`), WAI-ARIA `role="grid"` keyboard navigation, and SSR-safe `referenceDate` / `clock` anchors.
  - 6 SaaS visual variants (`minimal`, `bordered`, `glass`, `soft`, `elevated`, `compact`), 12 matching TailWolf palettes, and 5 shadow modes (`none`, `sm`, `md`, `lg`, `glow`).

### Patch Changes

- Updated dependencies
  - @tailwolf-ui/day-time-picker@1.0.0
