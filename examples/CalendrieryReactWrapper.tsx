import { useEffect, useMemo, useRef, type CSSProperties, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Calendriery,
  type CalendarEvent,
  type CalendarEventElementProps,
  type CalendarOptions,
  type CalendarSlotSelection,
  type CalendarView,
} from "calendriery";
import "calendriery/style.css";

type AccessorKey<T> = Extract<keyof T, string>;
type Accessor<T> = AccessorKey<T> | ((item: T) => Date);
type RbcView = "month" | "week" | "day" | "agenda";

type EventComponentProps<TEvent> = {
  event: TEvent;
  title?: string;
};

type EventPropGetterResult = CalendarEventElementProps | void;

type WrapperEventBase = Record<string, unknown> & {
  id?: string | number;
  title?: string | number;
  start?: Date | string | number;
  end?: Date | string | number;
  allDay?: boolean;
  color?: string;
};

type WrapperProps<TEvent extends WrapperEventBase> = {
  selectable?: boolean;
  events?: TEvent[];
  startAccessor?: Accessor<TEvent>;
  endAccessor?: Accessor<TEvent>;
  culture?: string;
  style?: CSSProperties;
  onSelectSlot?: (selection: CalendarSlotSelection & { action: "select" }) => void;
  onSelectEvent?: (event: TEvent) => void;
  defaultView?: RbcView;
  messages?: {
    next?: string;
    previous?: string;
    today?: string;
    month?: string;
    week?: string;
    day?: string;
    agenda?: string;
  };
  components?: {
    event?: ComponentType<EventComponentProps<TEvent>>;
  };
  scrollToTime?: Date;
  eventPropGetter?: (event: TEvent) => EventPropGetterResult;
  min?: Date;
  max?: Date;
  onRangeChange?: (range: { start: Date; end: Date }, view: CalendarView) => void;
  onView?: (view: CalendarView) => void;
};

const VIEW_MAP: Record<RbcView, CalendarView> = {
  month: "month",
  week: "week",
  day: "day",
  agenda: "agenda",
};

const toDate = (value: unknown): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const getDateByAccessor = <T extends WrapperEventBase>(
  item: T,
  accessor: Accessor<T> | undefined,
  fallbackKey: keyof T,
): Date => {
  const fallback = toDate(item[fallbackKey]) ?? new Date();
  if (!accessor) {
    return fallback;
  }
  if (typeof accessor === "function") {
    return toDate(accessor(item)) ?? fallback;
  }
  return toDate(item[accessor]) ?? fallback;
};

export function CalendrieryReactWrapper<TEvent extends WrapperEventBase>({
  selectable = false,
  events = [],
  startAccessor = "start" as keyof TEvent,
  endAccessor = "end" as keyof TEvent,
  culture = "en",
  style,
  onSelectSlot,
  onSelectEvent,
  defaultView = "month",
  messages,
  components,
  scrollToTime,
  eventPropGetter,
  min,
  max,
  onRangeChange,
  onView,
}: WrapperProps<TEvent>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<Calendriery | null>(null);

  void scrollToTime;

  const normalizedEvents = useMemo<CalendarEvent[]>(() => {
    return events.map((event, index) => {
      const start = getDateByAccessor(event, startAccessor, "start" as keyof TEvent);
      const end = getDateByAccessor(event, endAccessor, "end" as keyof TEvent);
      const titleValue = event.title;
      const title =
        typeof titleValue === "string"
          ? titleValue
          : typeof titleValue === "number"
            ? String(titleValue)
            : "Untitled event";

      const idCandidate = event.id;
      const id =
        typeof idCandidate === "string" || typeof idCandidate === "number"
          ? String(idCandidate)
          : `evt-${index}-${start.getTime()}`;

      return {
        id,
        title,
        start,
        end,
        allDay: Boolean(event.allDay),
        color: typeof event.color === "string" ? event.color : undefined,
        meta: { raw: event },
      };
    });
  }, [events, startAccessor, endAccessor]);

  useEffect(() => {
    if (!rootRef.current) return;

    const options: CalendarOptions = {
      selectable,
      locale: culture,
      initialView: VIEW_MAP[defaultView] ?? "month",
      hourStart: min?.getHours(),
      hourEnd: max?.getHours(),
      events: normalizedEvents,
      messages: {
        next: messages?.next,
        prev: messages?.previous,
        today: messages?.today,
        month: messages?.month,
        week: messages?.week,
        day: messages?.day,
        agenda: messages?.agenda,
      },
      onSelectSlot: (selection) => {
        onSelectSlot?.({ ...selection, action: "select" });
      },
      onEventClick: (calendarEvent) => {
        const raw = calendarEvent.meta?.raw as TEvent | undefined;
        if (raw) onSelectEvent?.(raw);
      },
      onRangeChange,
      onView,
      eventPropGetter: (calendarEvent, _view) => {
        const raw = calendarEvent.meta?.raw as TEvent | undefined;
        if (!raw || !eventPropGetter) return;
        return eventPropGetter(raw);
      },
      eventRenderer: ({ event: calendarEvent }) => {
        const raw = calendarEvent.meta?.raw as TEvent | undefined;
        const EventComponent = components?.event;
        if (!raw || !EventComponent) return;
        return renderToStaticMarkup(
          <EventComponent event={raw} title={calendarEvent.title} />,
        );
      },
    };

    calendarRef.current = new Calendriery(rootRef.current, options);
    return () => calendarRef.current?.destroy();
  }, []);

  useEffect(() => {
    if (!calendarRef.current) return;
    calendarRef.current.setEvents(normalizedEvents);
  }, [normalizedEvents]);

  return <div ref={rootRef} style={style} />;
}
