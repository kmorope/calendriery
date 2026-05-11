export type CalendarView = "month" | "week" | "day" | "agenda";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  color?: string;
  meta?: Record<string, unknown>;
}

export interface CalendarRange {
  start: Date;
  end: Date;
}

export interface CalendarSlotSelection {
  start: Date;
  end: Date;
  slots: Date[];
  view: Exclude<CalendarView, "agenda">;
  allDay: boolean;
}

export interface CalendarTitleContext {
  view: CalendarView;
  date: Date;
  range: CalendarRange;
  locale: string;
  defaultTitle: string;
}

export type CalendarInteractionEvent = MouseEvent | PointerEvent;
export type CalendarColorMode = "light" | "dark" | "auto";
export type CalendarNavigateAction =
  | "prev"
  | "next"
  | "today"
  | "date"
  | "view";
export type CalendarInlineStyle = Record<string, string | number>;

export interface CalendarEventElementProps {
  className?: string;
  style?: CalendarInlineStyle;
  attributes?: Record<string, string>;
}

export interface CalendarEventRenderContext {
  event: CalendarEvent;
  view: CalendarView;
  locale: string;
  range: CalendarRange;
  defaultLabel: string;
}

export interface CalendarTheme {
  text: string;
  mutedText: string;
  border: string;
  surface: string;
  surfaceSoft: string;
  accent: string;
  accentSoft: string;
  todayBackground: string;
  outsideBackground: string;
  selectedBackground: string;
  selectionOutline: string;
}

export interface CalendarMessages {
  today: string;
  prev: string;
  next: string;
  month: string;
  week: string;
  day: string;
  agenda: string;
  titleRangeSeparator: string;
  titleAgendaPrefix: string;
  timeRangeSeparator: string;
  allDay: string;
  noEvents: string;
  more: (hiddenCount: number) => string;
  title?: (context: CalendarTitleContext) => string;
}

export interface CalendarOptions {
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  initialDate?: Date;
  initialView?: CalendarView;
  hourStart?: number;
  hourEnd?: number;
  stepMinutes?: 15 | 30 | 60;
  maxVisibleEventsPerDay?: number;
  minDate?: Date;
  maxDate?: Date;
  selectable?: boolean;
  colorMode?: CalendarColorMode;
  theme?: Partial<CalendarTheme>;
  messages?: Partial<CalendarMessages>;
  events?: CalendarEvent[];
  eventRenderer?: (
    context: CalendarEventRenderContext,
  ) => string | Node | null | undefined;
  eventPropGetter?: (
    event: CalendarEvent,
    view: CalendarView,
  ) => CalendarEventElementProps | void;
  onEventClick?: (event: CalendarEvent, nativeEvent: MouseEvent) => void;
  onSlotClick?: (date: Date, nativeEvent: MouseEvent) => void;
  onSelectSlot?: (
    selection: CalendarSlotSelection,
    nativeEvent: CalendarInteractionEvent,
  ) => void;
  onSelectionPreview?: (
    selection: CalendarSlotSelection | null,
    nativeEvent: CalendarInteractionEvent,
  ) => void;
  onMoreClick?: (
    date: Date,
    hiddenEvents: CalendarEvent[],
    nativeEvent: MouseEvent,
  ) => void;
  onRangeChange?: (range: CalendarRange, view: CalendarView) => void;
  onView?: (view: CalendarView) => void;
  onViewChange?: (view: CalendarView) => void;
  onNavigate?: (
    date: Date,
    view: CalendarView,
    action: CalendarNavigateAction,
  ) => void;
}

interface DayLayoutEvent {
  event: CalendarEvent;
  dayStartMinute: number;
  dayEndMinute: number;
  col: number;
  colSpan: number;
}

type InternalCalendarOptions = {
  locale: string;
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hourStart: number;
  hourEnd: number;
  stepMinutes: 15 | 30 | 60;
  maxVisibleEventsPerDay: number;
  minDate?: Date;
  maxDate?: Date;
  selectable: boolean;
  colorMode: CalendarColorMode;
  theme: Partial<CalendarTheme>;
  messages: CalendarMessages;
  eventRenderer?: (
    context: CalendarEventRenderContext,
  ) => string | Node | null | undefined;
  eventPropGetter?: (
    event: CalendarEvent,
    view: CalendarView,
  ) => CalendarEventElementProps | void;
  initialDate?: Date;
  initialView?: CalendarView;
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent, nativeEvent: MouseEvent) => void;
  onSlotClick?: (date: Date, nativeEvent: MouseEvent) => void;
  onSelectSlot?: (
    selection: CalendarSlotSelection,
    nativeEvent: CalendarInteractionEvent,
  ) => void;
  onSelectionPreview?: (
    selection: CalendarSlotSelection | null,
    nativeEvent: CalendarInteractionEvent,
  ) => void;
  onMoreClick?: (
    date: Date,
    hiddenEvents: CalendarEvent[],
    nativeEvent: MouseEvent,
  ) => void;
  onRangeChange?: (range: CalendarRange, view: CalendarView) => void;
  onView?: (view: CalendarView) => void;
  onViewChange?: (view: CalendarView) => void;
  onNavigate?: (
    date: Date,
    view: CalendarView,
    action: CalendarNavigateAction,
  ) => void;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const DEFAULT_MESSAGES: CalendarMessages = {
  today: "Today",
  prev: "Prev",
  next: "Next",
  month: "Month",
  week: "Week",
  day: "Day",
  agenda: "Agenda",
  titleRangeSeparator: " - ",
  titleAgendaPrefix: "Agenda",
  timeRangeSeparator: " to ",
  allDay: "all day",
  noEvents: "No events in this range.",
  more: (hiddenCount) => `+${hiddenCount} more`,
};

export class Calendriery {
  private readonly root: HTMLElement;
  private options: InternalCalendarOptions;
  private suppressNextSlotClick: boolean;
  private colorSchemeQuery?: MediaQueryList;
  private readonly boundColorSchemeChange: () => void;

  private currentDate: Date;
  private currentView: CalendarView;
  private events: CalendarEvent[];

  constructor(root: HTMLElement, options: CalendarOptions = {}) {
    this.root = root;

    this.options = this.makeInternalOptions(options);

    this.currentDate = this.clampDate(options.initialDate ?? new Date());
    this.currentView = options.initialView ?? "month";
    this.events = (options.events ?? []).map((event) => ({ ...event }));
    this.suppressNextSlotClick = false;
    this.boundColorSchemeChange = () => {
      if (this.options.colorMode === "auto") {
        this.applyColorMode();
      }
    };

    this.root.classList.add("vc-root");
    this.applyColorMode(this.options.colorMode);
    this.applyTheme(this.options.theme);
    this.render();
  }

  public destroy(): void {
    this.detachColorSchemeListener();
    this.root.innerHTML = "";
    this.root.classList.remove("vc-root");
    this.root.removeAttribute("data-vc-mode");
    this.applyTheme();
  }

  public setEvents(events: CalendarEvent[]): void {
    this.events = events.map((event) => ({ ...event }));
    this.render();
  }

  public addEvent(event: CalendarEvent): void {
    this.events = [...this.events, { ...event }];
    this.render();
  }

  public updateEvent(event: CalendarEvent): void {
    this.events = this.events.map((existing) =>
      existing.id === event.id ? { ...event } : existing,
    );
    this.render();
  }

  public removeEvent(eventId: string): void {
    this.events = this.events.filter((event) => event.id !== eventId);
    this.render();
  }

  public clearEvents(): void {
    this.events = [];
    this.render();
  }

  public getEvents(): CalendarEvent[] {
    return this.events.map((event) => ({ ...event }));
  }

  public getEventsInRange(start: Date, end: Date): CalendarEvent[] {
    return this.eventsInRange(start, end).map((event) => ({ ...event }));
  }

  public setOptions(nextOptions: Partial<CalendarOptions>): void {
    this.options = this.makeInternalOptions({
      ...this.options,
      ...nextOptions,
      theme: {
        ...this.options.theme,
        ...(nextOptions.theme ?? {}),
      },
      messages: {
        ...this.options.messages,
        ...(nextOptions.messages ?? {}),
      },
    });

    if (nextOptions.initialView) {
      this.currentView = nextOptions.initialView;
    }

    if (nextOptions.initialDate) {
      this.currentDate = this.clampDate(nextOptions.initialDate);
    } else {
      this.currentDate = this.clampDate(this.currentDate);
    }

    this.applyColorMode(this.options.colorMode);
    this.applyTheme(this.options.theme);

    this.render();
  }

  public setColorMode(colorMode: CalendarColorMode): void {
    this.options.colorMode = colorMode;
    this.applyColorMode(colorMode);
  }

  public getColorMode(): CalendarColorMode {
    return this.options.colorMode;
  }

  public setTheme(theme: Partial<CalendarTheme>): void {
    this.options.theme = {
      ...this.options.theme,
      ...theme,
    };

    this.applyTheme(this.options.theme);
  }

  public resetTheme(): void {
    this.options.theme = {};
    this.applyTheme();
  }

  public next(): void {
    this.navigate("next");
  }

  public prev(): void {
    this.navigate("prev");
  }

  public today(): void {
    this.navigate("today");
  }

  public navigate(direction: "prev" | "next" | "today"): void {
    if (!this.canNavigate(direction)) {
      return;
    }

    if (direction === "today") {
      this.currentDate = this.clampDate(new Date());
      this.render();
      this.options.onNavigate?.(this.currentDate, this.currentView, direction);
      return;
    }

    const amount = direction === "next" ? 1 : -1;
    let nextDate: Date;

    if (this.currentView === "month") {
      const next = new Date(this.currentDate);
      next.setMonth(next.getMonth() + amount);
      nextDate = this.startOfDay(next);
    } else if (this.currentView === "week") {
      nextDate = this.addDays(this.currentDate, amount * 7);
    } else if (this.currentView === "day") {
      nextDate = this.addDays(this.currentDate, amount);
    } else {
      nextDate = this.addDays(this.currentDate, amount * 30);
    }

    this.currentDate = this.clampDate(nextDate);
    this.render();
    this.options.onNavigate?.(this.currentDate, this.currentView, direction);
  }

  public setView(view: CalendarView): void {
    if (view === this.currentView) {
      return;
    }

    this.currentView = view;
    this.render();
    this.options.onView?.(view);
    this.options.onViewChange?.(view);
    this.options.onNavigate?.(this.currentDate, this.currentView, "view");
  }

  public setDate(date: Date): void {
    this.currentDate = this.clampDate(date);
    this.render();
    this.options.onNavigate?.(this.currentDate, this.currentView, "date");
  }

  public getDate(): Date {
    return new Date(this.currentDate);
  }

  public getView(): CalendarView {
    return this.currentView;
  }

  public getVisibleRange(): CalendarRange {
    if (this.currentView === "month") {
      return this.getMonthRange(this.currentDate);
    }

    if (this.currentView === "week") {
      const start = this.startOfWeek(this.currentDate);
      const end = this.endOfWeek(this.currentDate);
      return { start, end };
    }

    if (this.currentView === "day") {
      const start = this.startOfDay(this.currentDate);
      return { start, end: this.endOfDay(start) };
    }

    const start = this.startOfDay(this.currentDate);
    const end = this.endOfDay(this.addDays(start, 29));
    return { start, end };
  }

  private render(): void {
    this.root.innerHTML = "";

    const shell = document.createElement("section");
    shell.className = "vc-shell";

    shell.append(this.renderToolbar());

    if (this.currentView === "month") {
      shell.append(this.renderMonthView());
    } else if (this.currentView === "week") {
      shell.append(this.renderTimeGridView(7));
    } else if (this.currentView === "day") {
      shell.append(this.renderTimeGridView(1));
    } else {
      shell.append(this.renderAgendaView());
    }

    this.root.append(shell);

    const range = this.getVisibleRange();
    this.options.onRangeChange?.(range, this.currentView);
  }

  private renderToolbar(): HTMLElement {
    const toolbar = document.createElement("header");
    toolbar.className = "vc-toolbar";

    const left = document.createElement("div");
    left.className = "vc-toolbar-group";

    const todayButton = this.makeButton(this.options.messages.today, () =>
      this.navigate("today"),
    );
    todayButton.disabled = !this.canNavigate("today");

    const prevButton = this.makeButton(this.options.messages.prev, () =>
      this.navigate("prev"),
    );
    prevButton.disabled = !this.canNavigate("prev");

    const nextButton = this.makeButton(this.options.messages.next, () =>
      this.navigate("next"),
    );
    nextButton.disabled = !this.canNavigate("next");

    left.append(todayButton, prevButton, nextButton);

    const title = document.createElement("h2");
    title.className = "vc-title";
    title.textContent = this.getTitleText();

    const right = document.createElement("div");
    right.className = "vc-toolbar-group vc-view-switcher";

    (["month", "week", "day", "agenda"] as CalendarView[]).forEach((view) => {
      const buttonLabel =
        view === "month"
          ? this.options.messages.month
          : view === "week"
            ? this.options.messages.week
            : view === "day"
              ? this.options.messages.day
              : this.options.messages.agenda;

      const button = this.makeButton(buttonLabel, () => this.setView(view));
      button.dataset.active = String(view === this.currentView);
      right.append(button);
    });

    toolbar.append(left, title, right);
    return toolbar;
  }

  private renderMonthView(): HTMLElement {
    const range = this.getMonthRange(this.currentDate);
    const events = this.eventsInRange(range.start, range.end);

    const month = document.createElement("section");
    month.className = "vc-month";

    const weekdayRow = document.createElement("div");
    weekdayRow.className = "vc-weekday-row";

    this.getWeekdayNames().forEach((label) => {
      const cell = document.createElement("div");
      cell.className = "vc-weekday-cell";
      cell.textContent = label;
      weekdayRow.append(cell);
    });

    month.append(weekdayRow);

    const grid = document.createElement("div");
    grid.className = "vc-month-grid";

    const monthCells: HTMLElement[] = [];
    let monthSelectionStartMs: number | null = null;
    let monthSelectionEndMs: number | null = null;
    let activePointerId: number | null = null;

    const paintMonthSelection = (): void => {
      monthCells.forEach((cell) => {
        const dayMs = Number(cell.dataset.dayMs);
        const isActive =
          monthSelectionStartMs !== null &&
          monthSelectionEndMs !== null &&
          dayMs >= Math.min(monthSelectionStartMs, monthSelectionEndMs) &&
          dayMs <= Math.max(monthSelectionStartMs, monthSelectionEndMs);
        cell.dataset.selected = String(isActive);
      });
    };

    const clearMonthSelection = (): void => {
      monthSelectionStartMs = null;
      monthSelectionEndMs = null;
      activePointerId = null;
      monthCells.forEach((cell) => {
        cell.dataset.selected = "false";
      });
    };

    for (
      let day = new Date(range.start);
      day <= range.end;
      day = this.addDays(day, 1)
    ) {
      const cell = document.createElement("article");
      cell.className = "vc-month-cell";
      cell.dataset.dayMs = String(this.startOfDay(day).getTime());
      cell.dataset.outside = String(
        day.getMonth() !== this.currentDate.getMonth(),
      );
      cell.dataset.today = String(this.isSameDay(day, new Date()));
      cell.dataset.selected = "false";

      if (this.options.selectable) {
        cell.addEventListener("pointerdown", (nativeEvent) => {
          const target = nativeEvent.target as HTMLElement;
          if (
            target.closest(".vc-event-button") ||
            target.closest(".vc-more") ||
            target.closest(".vc-day-number")
          ) {
            return;
          }

          if (nativeEvent.pointerType === "mouse" && nativeEvent.button !== 0) {
            return;
          }

          nativeEvent.preventDefault();
          activePointerId = nativeEvent.pointerId;
          this.root.dataset.selecting = "true";

          monthSelectionStartMs = this.startOfDay(day).getTime();
          monthSelectionEndMs = monthSelectionStartMs;
          paintMonthSelection();
          this.options.onSelectionPreview?.(
            this.buildMonthSelection(
              monthSelectionStartMs,
              monthSelectionEndMs,
            ),
            nativeEvent,
          );

          const handlePointerMove = (moveEvent: PointerEvent): void => {
            if (moveEvent.pointerId !== activePointerId) {
              return;
            }

            const hovered = document
              .elementFromPoint(moveEvent.clientX, moveEvent.clientY)
              ?.closest(".vc-month-cell") as HTMLElement | null;

            if (!hovered?.dataset.dayMs) {
              return;
            }

            monthSelectionEndMs = Number(hovered.dataset.dayMs);
            paintMonthSelection();

            if (
              monthSelectionStartMs !== null &&
              monthSelectionEndMs !== null
            ) {
              this.options.onSelectionPreview?.(
                this.buildMonthSelection(
                  monthSelectionStartMs,
                  monthSelectionEndMs,
                ),
                moveEvent,
              );
            }
          };

          const finishSelection = (finishEvent: PointerEvent): void => {
            if (finishEvent.pointerId !== activePointerId) {
              return;
            }

            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", finishSelection);
            window.removeEventListener("pointercancel", finishSelection);

            this.root.dataset.selecting = "false";

            if (
              monthSelectionStartMs === null ||
              monthSelectionEndMs === null
            ) {
              clearMonthSelection();
              this.options.onSelectionPreview?.(null, finishEvent);
              return;
            }

            const selection = this.buildMonthSelection(
              monthSelectionStartMs,
              monthSelectionEndMs,
            );
            this.options.onSelectSlot?.(selection, finishEvent);
            this.options.onSelectionPreview?.(null, finishEvent);

            clearMonthSelection();
          };

          window.addEventListener("pointermove", handlePointerMove);
          window.addEventListener("pointerup", finishSelection);
          window.addEventListener("pointercancel", finishSelection);
        });
      }

      const dayButton = document.createElement("button");
      dayButton.type = "button";
      dayButton.className = "vc-day-number";
      dayButton.textContent = String(day.getDate());
      dayButton.addEventListener("click", (nativeEvent) => {
        this.options.onSlotClick?.(new Date(day), nativeEvent);
      });

      const list = document.createElement("ul");
      list.className = "vc-event-list";

      const dayEvents = events
        .filter((event) => this.overlapsDay(event, day))
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      dayEvents
        .slice(0, this.options.maxVisibleEventsPerDay)
        .forEach((event) => {
          list.append(this.renderMonthEvent(event));
        });

      if (dayEvents.length > this.options.maxVisibleEventsPerDay) {
        const hiddenEvents = dayEvents.slice(
          this.options.maxVisibleEventsPerDay,
        );
        const more = document.createElement("button");
        more.type = "button";
        more.className = "vc-more";
        more.textContent = this.options.messages.more(hiddenEvents.length);
        more.addEventListener("click", (nativeEvent) => {
          this.options.onMoreClick?.(new Date(day), hiddenEvents, nativeEvent);
        });
        list.append(more);
      }

      cell.append(dayButton, list);
      grid.append(cell);
      monthCells.push(cell);
    }

    month.append(grid);
    return month;
  }

  private renderMonthEvent(event: CalendarEvent): HTMLElement {
    const item = document.createElement("li");
    item.className = "vc-event-pill";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "vc-event-button";
    this.applyEventElementProps(button, event, "month");
    if (event.color) {
      button.style.setProperty("--event-color", event.color);
    }

    const startText = event.allDay
      ? this.options.messages.allDay
      : this.formatTime(event.start);

    const defaultLabel = `${startText} ${event.title}`;
    this.applyEventContent(button, event, "month", defaultLabel);
    button.title = `${event.title} (${this.formatDateTime(event.start)} - ${this.formatDateTime(event.end)})`;

    button.addEventListener("click", (nativeEvent) => {
      this.options.onEventClick?.(event, nativeEvent);
    });

    item.append(button);
    return item;
  }

  private renderTimeGridView(dayCount: 1 | 7): HTMLElement {
    const section = document.createElement("section");
    section.className = "vc-time-grid";

    const baseDay =
      dayCount === 1 ? this.currentDate : this.startOfWeek(this.currentDate);
    const days = Array.from({ length: dayCount }, (_, index) =>
      this.addDays(baseDay, index),
    );

    const header = document.createElement("div");
    header.className = "vc-time-grid-header";

    const corner = document.createElement("div");
    corner.className = "vc-time-grid-corner";
    header.append(corner);

    days.forEach((day) => {
      const dayHeader = document.createElement("button");
      dayHeader.type = "button";
      dayHeader.className = "vc-time-grid-day";
      dayHeader.dataset.today = String(this.isSameDay(day, new Date()));
      dayHeader.textContent = this.formatDayHeader(day, dayCount === 1);
      dayHeader.addEventListener("click", (nativeEvent) => {
        this.options.onSlotClick?.(new Date(day), nativeEvent);
      });
      header.append(dayHeader);
    });

    section.append(header);

    const body = document.createElement("div");
    body.className = "vc-time-grid-body";

    const gutter = document.createElement("div");
    gutter.className = "vc-time-gutter";
    const hours = this.hoursRange();
    const slotDurationMinutes = this.options.stepMinutes;

    hours.forEach((hour) => {
      const label = document.createElement("div");
      label.className = "vc-time-label";
      label.textContent = this.formatHour(hour);
      gutter.append(label);
    });

    body.append(gutter);

    const allSlots: HTMLButtonElement[] = [];
    let slotSelectionStartMs: number | null = null;
    let slotSelectionEndMs: number | null = null;
    let activePointerId: number | null = null;

    const paintSlotSelection = (): void => {
      allSlots.forEach((slot) => {
        const slotMs = Number(slot.dataset.slotMs);
        const isActive =
          slotSelectionStartMs !== null &&
          slotSelectionEndMs !== null &&
          slotMs >= Math.min(slotSelectionStartMs, slotSelectionEndMs) &&
          slotMs <= Math.max(slotSelectionStartMs, slotSelectionEndMs);
        slot.dataset.selected = String(isActive);
      });
    };

    const clearSlotSelection = (): void => {
      slotSelectionStartMs = null;
      slotSelectionEndMs = null;
      activePointerId = null;
      allSlots.forEach((slot) => {
        slot.dataset.selected = "false";
      });
    };

    days.forEach((day) => {
      const column = document.createElement("div");
      column.className = "vc-day-column";
      column.dataset.today = String(this.isSameDay(day, new Date()));

      const slotLayer = document.createElement("div");
      slotLayer.className = "vc-slot-layer";
      const daySlots = this.buildDaySlots(day);
      slotLayer.style.setProperty("--rows", String(daySlots.length));
      slotLayer.style.setProperty(
        "--slot-size",
        `${(3.25 * slotDurationMinutes) / 60}rem`,
      );

      daySlots.forEach((slotDate) => {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "vc-slot";
        const selected = new Date(slotDate);
        slot.dataset.slotMs = String(selected.getTime());
        slot.dataset.selected = "false";

        if (this.options.selectable) {
          slot.addEventListener("pointerdown", (nativeEvent) => {
            if (
              nativeEvent.pointerType === "mouse" &&
              nativeEvent.button !== 0
            ) {
              return;
            }

            nativeEvent.preventDefault();
            activePointerId = nativeEvent.pointerId;
            this.root.dataset.selecting = "true";

            slotSelectionStartMs = Number(slot.dataset.slotMs);
            slotSelectionEndMs = slotSelectionStartMs;
            paintSlotSelection();
            this.options.onSelectionPreview?.(
              this.buildTimedSelection(
                slotSelectionStartMs,
                slotSelectionEndMs,
                dayCount,
              ),
              nativeEvent,
            );

            const handlePointerMove = (moveEvent: PointerEvent): void => {
              if (moveEvent.pointerId !== activePointerId) {
                return;
              }

              const hovered = document
                .elementFromPoint(moveEvent.clientX, moveEvent.clientY)
                ?.closest(".vc-slot") as HTMLElement | null;

              if (!hovered?.dataset.slotMs) {
                return;
              }

              slotSelectionEndMs = Number(hovered.dataset.slotMs);
              paintSlotSelection();

              if (
                slotSelectionStartMs !== null &&
                slotSelectionEndMs !== null
              ) {
                this.options.onSelectionPreview?.(
                  this.buildTimedSelection(
                    slotSelectionStartMs,
                    slotSelectionEndMs,
                    dayCount,
                  ),
                  moveEvent,
                );
              }
            };

            const finishSelection = (finishEvent: PointerEvent): void => {
              if (finishEvent.pointerId !== activePointerId) {
                return;
              }

              window.removeEventListener("pointermove", handlePointerMove);
              window.removeEventListener("pointerup", finishSelection);
              window.removeEventListener("pointercancel", finishSelection);

              this.root.dataset.selecting = "false";

              if (
                slotSelectionStartMs === null ||
                slotSelectionEndMs === null
              ) {
                clearSlotSelection();
                this.options.onSelectionPreview?.(null, finishEvent);
                return;
              }

              const selection = this.buildTimedSelection(
                slotSelectionStartMs,
                slotSelectionEndMs,
                dayCount,
              );
              this.options.onSelectSlot?.(selection, finishEvent);
              this.options.onSelectionPreview?.(null, finishEvent);

              this.suppressNextSlotClick = true;
              clearSlotSelection();
            };

            window.addEventListener("pointermove", handlePointerMove);
            window.addEventListener("pointerup", finishSelection);
            window.addEventListener("pointercancel", finishSelection);
          });
        }

        slot.addEventListener("click", (nativeEvent) => {
          if (this.suppressNextSlotClick) {
            this.suppressNextSlotClick = false;
            return;
          }

          this.options.onSlotClick?.(selected, nativeEvent);
        });
        slotLayer.append(slot);
        allSlots.push(slot);
      });

      const eventsLayer = document.createElement("div");
      eventsLayer.className = "vc-events-layer";
      eventsLayer.style.setProperty("--rows", String(daySlots.length));
      eventsLayer.style.setProperty(
        "--slot-size",
        `${(3.25 * slotDurationMinutes) / 60}rem`,
      );

      const layouts = this.layoutEventsForDay(day);
      const startMinute = this.options.hourStart * 60;
      const totalMinutes = (this.options.hourEnd - this.options.hourStart) * 60;

      layouts.forEach((layout) => {
        const topPercent =
          ((layout.dayStartMinute - startMinute) / totalMinutes) * 100;
        const heightPercent =
          ((layout.dayEndMinute - layout.dayStartMinute) / totalMinutes) * 100;

        const eventEl = document.createElement("button");
        eventEl.type = "button";
        eventEl.className = "vc-time-event";
        this.applyEventElementProps(eventEl, layout.event, this.currentView);
        if (layout.event.color) {
          eventEl.style.setProperty("--event-color", layout.event.color);
        }

        const widthPercent = 100 / layout.colSpan;
        const leftPercent = layout.col * widthPercent;

        eventEl.style.top = `${Math.max(0, topPercent)}%`;
        eventEl.style.height = `${Math.max(2.5, heightPercent)}%`;
        eventEl.style.width = `calc(${widthPercent}% - 6px)`;
        eventEl.style.left = `calc(${leftPercent}% + 3px)`;

        eventEl.title = `${layout.event.title} (${this.formatDateTime(layout.event.start)} - ${this.formatDateTime(layout.event.end)})`;
        const defaultLabel = `${layout.event.title} ${this.formatTime(layout.event.start)} - ${this.formatTime(layout.event.end)}`;
        this.applyEventContent(
          eventEl,
          layout.event,
          this.currentView,
          defaultLabel,
          `<strong>${layout.event.title}</strong><span>${this.formatTime(layout.event.start)} - ${this.formatTime(layout.event.end)}</span>`,
        );
        eventEl.addEventListener("click", (nativeEvent) => {
          this.options.onEventClick?.(layout.event, nativeEvent);
        });

        eventsLayer.append(eventEl);
      });

      column.append(slotLayer, eventsLayer);
      body.append(column);
    });

    section.append(body);
    return section;
  }

  private renderAgendaView(): HTMLElement {
    const section = document.createElement("section");
    section.className = "vc-agenda";

    const range = this.getVisibleRange();
    const events = this.eventsInRange(range.start, range.end).sort(
      (a, b) => a.start.getTime() - b.start.getTime(),
    );

    if (events.length === 0) {
      const empty = document.createElement("p");
      empty.className = "vc-empty";
      empty.textContent = this.options.messages.noEvents;
      section.append(empty);
      return section;
    }

    const list = document.createElement("ul");
    list.className = "vc-agenda-list";

    events.forEach((event) => {
      const item = document.createElement("li");
      item.className = "vc-agenda-item";

      const time = document.createElement("p");
      time.className = "vc-agenda-time";
      time.textContent = `${this.formatDate(event.start)}${this.options.messages.titleRangeSeparator}${event.allDay ? this.options.messages.allDay : `${this.formatTime(event.start)}${this.options.messages.timeRangeSeparator}${this.formatTime(event.end)}`}`;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "vc-agenda-event";
      this.applyEventElementProps(button, event, "agenda");
      if (event.color) {
        button.style.setProperty("--event-color", event.color);
      }
      this.applyEventContent(button, event, "agenda", event.title);
      button.addEventListener("click", (nativeEvent) => {
        this.options.onEventClick?.(event, nativeEvent);
      });

      item.append(time, button);
      list.append(item);
    });

    section.append(list);
    return section;
  }

  private layoutEventsForDay(day: Date): DayLayoutEvent[] {
    const dayStart = this.startOfDay(day);
    const dayEnd = this.endOfDay(day);

    const events = this.eventsInRange(dayStart, dayEnd)
      .filter((event) => !event.allDay)
      .map((event) => {
        const start = Math.max(
          this.minutesSinceStartOfDay(event.start),
          this.options.hourStart * 60,
        );
        const end = Math.min(
          this.minutesSinceStartOfDay(event.end),
          this.options.hourEnd * 60,
        );

        return {
          event,
          dayStartMinute: start,
          dayEndMinute: Math.max(start + this.options.stepMinutes, end),
          col: 0,
          colSpan: 1,
        };
      })
      .filter((layout) => layout.dayEndMinute > layout.dayStartMinute)
      .sort((a, b) => a.dayStartMinute - b.dayStartMinute);

    const lanes: DayLayoutEvent[][] = [];

    events.forEach((layout) => {
      let assigned = false;
      for (let laneIndex = 0; laneIndex < lanes.length; laneIndex += 1) {
        const lane = lanes[laneIndex];
        const overlaps = lane.some(
          (existing) =>
            layout.dayStartMinute < existing.dayEndMinute &&
            layout.dayEndMinute > existing.dayStartMinute,
        );

        if (!overlaps) {
          layout.col = laneIndex;
          lane.push(layout);
          assigned = true;
          break;
        }
      }

      if (!assigned) {
        layout.col = lanes.length;
        lanes.push([layout]);
      }
    });

    const totalCols = Math.max(1, lanes.length);
    events.forEach((layout) => {
      layout.colSpan = totalCols;
    });

    return events;
  }

  private getMonthRange(date: Date): CalendarRange {
    const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    const start = this.startOfWeek(firstOfMonth);
    const end = this.endOfWeek(lastOfMonth);

    return { start, end };
  }

  private eventsInRange(start: Date, end: Date): CalendarEvent[] {
    const startMs = start.getTime();
    const endMs = end.getTime();

    return this.events.filter((event) => {
      const eventStart = event.start.getTime();
      const eventEnd = event.end.getTime();
      return eventStart <= endMs && eventEnd >= startMs;
    });
  }

  private overlapsDay(event: CalendarEvent, day: Date): boolean {
    const start = this.startOfDay(day).getTime();
    const end = this.endOfDay(day).getTime();
    return event.start.getTime() <= end && event.end.getTime() >= start;
  }

  private getTitleText(): string {
    const range = this.getVisibleRange();
    const separator = this.options.messages.titleRangeSeparator;
    let defaultTitle: string;

    if (this.currentView === "month") {
      defaultTitle = new Intl.DateTimeFormat(this.options.locale, {
        month: "long",
        year: "numeric",
      }).format(this.currentDate);
    } else if (this.currentView === "week") {
      const start = this.startOfWeek(this.currentDate);
      const end = this.endOfWeek(this.currentDate);
      const formattedStart = this.formatDate(start);
      const formattedEnd = this.formatDate(end);
      defaultTitle = `${formattedStart}${separator}${formattedEnd}`;
    } else if (this.currentView === "day") {
      defaultTitle = this.formatDate(this.currentDate);
    } else {
      defaultTitle = `${this.options.messages.titleAgendaPrefix}${separator}${this.formatDate(range.start)}${separator}${this.formatDate(range.end)}`;
    }

    return (
      this.options.messages.title?.({
        view: this.currentView,
        date: new Date(this.currentDate),
        range,
        locale: this.options.locale,
        defaultTitle,
      }) ?? defaultTitle
    );
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.options.locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  }

  private formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat(this.options.locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  private formatTime(date: Date): string {
    return new Intl.DateTimeFormat(this.options.locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  private formatHour(hour: number): string {
    const value = new Date();
    value.setHours(hour, 0, 0, 0);
    return new Intl.DateTimeFormat(this.options.locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(value);
  }

  private formatDayHeader(day: Date, includeDate: boolean): string {
    const formatter = new Intl.DateTimeFormat(this.options.locale, {
      weekday: "short",
      day: includeDate ? "numeric" : undefined,
      month: includeDate ? "short" : undefined,
    });

    return formatter.format(day);
  }

  private getWeekdayNames(): string[] {
    const monday = this.startOfWeek(new Date());
    return Array.from({ length: 7 }, (_, index) => {
      const day = this.addDays(monday, index);
      return new Intl.DateTimeFormat(this.options.locale, {
        weekday: "short",
      }).format(day);
    });
  }

  private hoursRange(): number[] {
    const range: number[] = [];
    for (
      let hour = this.options.hourStart;
      hour < this.options.hourEnd;
      hour += 1
    ) {
      range.push(hour);
    }
    return range;
  }

  private buildDaySlots(day: Date): Date[] {
    const slots: Date[] = [];
    const stepMs = this.options.stepMinutes * 60 * 1000;
    const start = new Date(day);
    start.setHours(this.options.hourStart, 0, 0, 0);
    const end = new Date(day);
    end.setHours(this.options.hourEnd, 0, 0, 0);

    for (let time = start.getTime(); time < end.getTime(); time += stepMs) {
      slots.push(new Date(time));
    }

    return slots;
  }

  private buildMonthSelection(
    selectionStartMs: number,
    selectionEndMs: number,
  ): CalendarSlotSelection {
    const startMs = Math.min(selectionStartMs, selectionEndMs);
    const endMs = Math.max(selectionStartMs, selectionEndMs);
    const slots: Date[] = [];

    for (let time = startMs; time <= endMs; time += DAY_MS) {
      slots.push(new Date(time));
    }

    return {
      start: new Date(startMs),
      end: this.endOfDay(new Date(endMs)),
      slots,
      view: "month",
      allDay: true,
    };
  }

  private buildTimedSelection(
    selectionStartMs: number,
    selectionEndMs: number,
    dayCount: 1 | 7,
  ): CalendarSlotSelection {
    const startMs = Math.min(selectionStartMs, selectionEndMs);
    const endMs = Math.max(selectionStartMs, selectionEndMs);
    const stepMs = this.options.stepMinutes * 60 * 1000;
    const slots: Date[] = [];

    for (let time = startMs; time <= endMs; time += stepMs) {
      slots.push(new Date(time));
    }

    return {
      start: new Date(startMs),
      end: new Date(endMs + stepMs),
      slots,
      view: dayCount === 1 ? "day" : "week",
      allDay: false,
    };
  }

  private minutesSinceStartOfDay(date: Date): number {
    return date.getHours() * 60 + date.getMinutes();
  }

  private applyEventContent(
    target: HTMLElement,
    event: CalendarEvent,
    view: CalendarView,
    defaultLabel: string,
    defaultHtml?: string,
  ): void {
    const renderer = this.options.eventRenderer;
    if (!renderer) {
      if (defaultHtml) {
        target.innerHTML = defaultHtml;
      } else {
        target.textContent = defaultLabel;
      }
      return;
    }

    const output = renderer({
      event,
      view,
      locale: this.options.locale,
      range: this.getVisibleRange(),
      defaultLabel,
    });

    if (output === null || output === undefined) {
      if (defaultHtml) {
        target.innerHTML = defaultHtml;
      } else {
        target.textContent = defaultLabel;
      }
      return;
    }

    if (typeof output === "string") {
      target.innerHTML = output;
      return;
    }

    target.replaceChildren(output);
  }

  private applyEventElementProps(
    element: HTMLElement,
    event: CalendarEvent,
    view: CalendarView,
  ): void {
    const props = this.options.eventPropGetter?.(event, view);
    if (!props) {
      return;
    }

    if (props.className?.trim()) {
      element.classList.add(...props.className.split(/\s+/));
    }

    if (props.style) {
      Object.entries(props.style).forEach(([key, value]) => {
        element.style.setProperty(
          key,
          typeof value === "number" ? String(value) : value,
        );
      });
    }

    if (props.attributes) {
      Object.entries(props.attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
      });
    }
  }

  private clampDate(date: Date): Date {
    const normalized = this.startOfDay(date);
    if (!this.options.minDate && !this.options.maxDate) {
      return normalized;
    }

    const minDate = this.options.minDate
      ? this.startOfDay(this.options.minDate)
      : undefined;
    const maxDate = this.options.maxDate
      ? this.startOfDay(this.options.maxDate)
      : undefined;

    if (minDate && normalized < minDate) {
      return minDate;
    }

    if (maxDate && normalized > maxDate) {
      return maxDate;
    }

    return normalized;
  }

  private canNavigate(direction: "prev" | "next" | "today"): boolean {
    if (!this.options.minDate && !this.options.maxDate) {
      return true;
    }

    const candidate = this.clampDate(this.computeNavigationCandidate(direction));
    return candidate.getTime() !== this.currentDate.getTime();
  }

  private computeNavigationCandidate(direction: "prev" | "next" | "today"): Date {
    if (direction === "today") {
      return this.startOfDay(new Date());
    }

    const amount = direction === "next" ? 1 : -1;
    if (this.currentView === "month") {
      const next = new Date(this.currentDate);
      next.setMonth(next.getMonth() + amount);
      return this.startOfDay(next);
    }

    if (this.currentView === "week") {
      return this.addDays(this.currentDate, amount * 7);
    }

    if (this.currentView === "day") {
      return this.addDays(this.currentDate, amount);
    }

    return this.addDays(this.currentDate, amount * 30);
  }

  private makeButton(label: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "vc-btn";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }

  private startOfWeek(date: Date): Date {
    const value = this.startOfDay(date);
    const day = value.getDay();
    const diff = (day - this.options.weekStartsOn + 7) % 7;
    return this.addDays(value, -diff);
  }

  private endOfWeek(date: Date): Date {
    const start = this.startOfWeek(date);
    return this.endOfDay(this.addDays(start, 6));
  }

  private startOfDay(date: Date): Date {
    const value = new Date(date);
    value.setHours(0, 0, 0, 0);
    return value;
  }

  private endOfDay(date: Date): Date {
    const value = new Date(date);
    value.setHours(23, 59, 59, 999);
    return value;
  }

  private addDays(date: Date, days: number): Date {
    return new Date(date.getTime() + days * DAY_MS);
  }

  private isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  private makeInternalOptions(
    options: Partial<CalendarOptions>,
  ): InternalCalendarOptions {
    const hourStart = options.hourStart ?? 7;
    const hourEnd = options.hourEnd ?? 22;
    const minDate = options.minDate ? this.startOfDay(options.minDate) : undefined;
    const maxDate = options.maxDate ? this.startOfDay(options.maxDate) : undefined;
    const normalizedMinDate =
      minDate && maxDate && minDate > maxDate ? maxDate : minDate;
    const normalizedMaxDate =
      minDate && maxDate && minDate > maxDate ? minDate : maxDate;

    return {
      locale: options.locale ?? navigator.language ?? "en-US",
      weekStartsOn: options.weekStartsOn ?? 1,
      hourStart,
      hourEnd: Math.max(hourStart + 1, hourEnd),
      stepMinutes: options.stepMinutes ?? 30,
      maxVisibleEventsPerDay: Math.max(1, options.maxVisibleEventsPerDay ?? 3),
      minDate: normalizedMinDate,
      maxDate: normalizedMaxDate,
      selectable: options.selectable ?? true,
      colorMode: options.colorMode ?? "auto",
      theme: options.theme ?? {},
      messages: {
        ...DEFAULT_MESSAGES,
        ...(options.messages ?? {}),
      },
      eventRenderer: options.eventRenderer,
      eventPropGetter: options.eventPropGetter,
      initialDate: options.initialDate,
      initialView: options.initialView,
      events: options.events,
      onEventClick: options.onEventClick,
      onSlotClick: options.onSlotClick,
      onSelectSlot: options.onSelectSlot,
      onSelectionPreview: options.onSelectionPreview,
      onMoreClick: options.onMoreClick,
      onRangeChange: options.onRangeChange,
      onView: options.onView,
      onViewChange: options.onViewChange,
      onNavigate: options.onNavigate,
    };
  }

  private applyColorMode(colorMode?: CalendarColorMode): void {
    const mode = colorMode ?? this.options.colorMode;
    this.detachColorSchemeListener();

    this.root.dataset.vcMode = mode;

    if (mode !== "auto") {
      return;
    }

    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    this.colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    this.colorSchemeQuery.addEventListener(
      "change",
      this.boundColorSchemeChange,
    );
  }

  private detachColorSchemeListener(): void {
    if (!this.colorSchemeQuery) {
      return;
    }

    this.colorSchemeQuery.removeEventListener(
      "change",
      this.boundColorSchemeChange,
    );
    this.colorSchemeQuery = undefined;
  }

  private applyTheme(theme?: Partial<CalendarTheme>): void {
    const root = this.root.style;
    const pairs: Array<[string, keyof CalendarTheme]> = [
      ["--vc-text", "text"],
      ["--vc-muted-text", "mutedText"],
      ["--vc-border", "border"],
      ["--vc-surface", "surface"],
      ["--vc-surface-soft", "surfaceSoft"],
      ["--vc-accent", "accent"],
      ["--vc-accent-soft", "accentSoft"],
      ["--vc-today-bg", "todayBackground"],
      ["--vc-outside-bg", "outsideBackground"],
      ["--vc-selected-bg", "selectedBackground"],
      ["--vc-selection-outline", "selectionOutline"],
    ];

    pairs.forEach(([cssVar, key]) => {
      const value = theme?.[key];
      if (value) {
        root.setProperty(cssVar, value);
      } else {
        root.removeProperty(cssVar);
      }
    });
  }
}
