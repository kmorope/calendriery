# calendriery

Framework-agnostic vanilla calendar library with month, week, day, and agenda views.

- No framework lock-in
- Native `Date` objects end-to-end
- Slot selection and event interactions
- Theme and i18n customization

## Installation

```bash
npm i calendriery
```

Also available with `pnpm`, `yarn`, and `bun`.

## Quick Start

```ts
import { Calendriery } from "calendriery";
import "calendriery/style.css";

const root = document.getElementById("calendar");
if (!root) throw new Error("Missing #calendar");

const calendar = new Calendriery(root, {
  initialView: "week",
  stepMinutes: 30,
  events: [
    {
      id: "evt-1",
      title: "Demo event",
      start: new Date("2026-04-06T09:00:00"),
      end: new Date("2026-04-06T10:00:00"),
    },
  ],
  onSelectSlot: ({ start, end }) => {
    console.log("Create event from", start, "to", end);
  },
});
```

## Event Model

```ts
type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  color?: string;
  meta?: Record<string, unknown>;
};
```

## Constructor Options

```ts
new Calendriery(root, {
  locale: "en-US",
  weekStartsOn: 1,
  initialDate: new Date(),
  initialView: "month", // month | week | day | agenda
  hourStart: 7,
  hourEnd: 22,
  stepMinutes: 30, // 15 | 30 | 60
  maxVisibleEventsPerDay: 3,
  selectable: true,
  colorMode: "auto", // light | dark | auto
  theme: {},
  messages: {},
  events: [],
  onEventClick: (event, nativeEvent) => {},
  onSlotClick: (date, nativeEvent) => {},
  onSelectSlot: (selection, nativeEvent) => {},
  onSelectionPreview: (selectionOrNull, nativeEvent) => {},
  onMoreClick: (date, hiddenEvents, nativeEvent) => {},
  onRangeChange: (range) => {},
  onViewChange: (view) => {},
  onNavigate: (date) => {},
});
```

## Public Methods

```ts
calendar.destroy();

calendar.setEvents(events);
calendar.addEvent(event);
calendar.updateEvent(event);
calendar.removeEvent(eventId);
calendar.clearEvents();
calendar.getEvents();
calendar.getEventsInRange(start, end);

calendar.setOptions(partialOptions);
calendar.setColorMode("light");
calendar.getColorMode();
calendar.setTheme({ accent: "#0f6f8f" });
calendar.resetTheme();

calendar.next();
calendar.prev();
calendar.today();
calendar.navigate("next");
calendar.setView("week");
calendar.setDate(new Date());
calendar.getDate();
calendar.getView();
calendar.getVisibleRange();
```

## Localization

```ts
const calendar = new Calendriery(root, {
  locale: "es-ES",
  messages: {
    today: "Hoy",
    prev: "Anterior",
    next: "Siguiente",
    month: "Mes",
    week: "Semana",
    day: "Dia",
    agenda: "Agenda",
    title: ({ view, defaultTitle }) =>
      view === "month" ? `Calendario: ${defaultTitle}` : defaultTitle,
  },
});
```

## Theming

### API theme override

```ts
calendar.setColorMode("auto");
calendar.setTheme({
  accent: "#0c4a6e",
  accentSoft: "#e0f2fe",
  border: "#bae6fd",
});
```

### CSS variables

```css
.my-calendar {
  --vc-accent: #0c4a6e;
  --vc-accent-soft: #e0f2fe;
  --vc-border: #bae6fd;
}
```

## Using With Framework Wrappers

This package is vanilla, but wrappers are straightforward.

### React wrapper

```tsx
import { useEffect, useRef } from "react";
import { Calendriery } from "calendriery";
import "calendriery/style.css";

export function CalendarReact({ events }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const calendar = new Calendriery(rootRef.current, { events });
    return () => calendar.destroy();
  }, [events]);

  return <div ref={rootRef} />;
}
```

## Development

```bash
npm run dev
npm run build
npm run build:demo
npm run build:all
```

## License

MIT
