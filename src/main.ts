import "./style.css";
import "./calendriery.css";
import {
  Calendriery,
  type CalendarEvent,
  type CalendarSlotSelection,
} from "./calendriery";
import {
  angularWrapperExample,
  angularWrapperExampleJs,
  eventCustomizationExample,
  i18nExample,
  installExample,
  interactionHandlersExample,
  interactionHandlersExampleJs,
  quickStartExample,
  reactBigCalendarCompatWrapperExample,
  reactBigCalendarCompatWrapperExampleJs,
  reactWrapperExample,
  reactWrapperExampleJs,
  svelteWrapperExample,
  svelteWrapperExampleJs,
  vueWrapperExample,
  vueWrapperExampleJs,
} from "./docs-examples";

type Runtime = "ts" | "js";
type Pm = "npm" | "pnpm" | "yarn" | "bun";
type WrapperKey = "react" | "compat" | "vue" | "svelte" | "angular";
type DocMode = "light" | "dark" | "auto";

const DOC_MODE_STORAGE_KEY = "calendriery-doc-mode";

const PM_INSTALL: Record<Pm, string> = {
  npm: installExample,
  pnpm: "pnpm add calendriery",
  yarn: "yarn add calendriery",
  bun: "bun add calendriery",
};

const WRAPPER_SNIPPETS: Record<WrapperKey, Record<Runtime, string>> = {
  react: { ts: reactWrapperExample, js: reactWrapperExampleJs },
  compat: {
    ts: reactBigCalendarCompatWrapperExample,
    js: reactBigCalendarCompatWrapperExampleJs,
  },
  vue: { ts: vueWrapperExample, js: vueWrapperExampleJs },
  svelte: { ts: svelteWrapperExample, js: svelteWrapperExampleJs },
  angular: { ts: angularWrapperExample, js: angularWrapperExampleJs },
};

const INTERACTION_SNIPPETS: Record<Runtime, string> = {
  ts: interactionHandlersExample,
  js: interactionHandlersExampleJs,
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app container");
}

app.innerHTML = `
  <div class="docs">
    <aside class="docs-nav">
      <span class="docs-badge">calendriery</span>
      <h1>Examples</h1>
      <p>Vanilla calendar with framework wrappers.</p>
      <div class="docs-mode">
        <span>Theme</span>
        <button class="doc-mode-btn" data-mode="light" data-active="false">Light</button>
        <button class="doc-mode-btn" data-mode="dark" data-active="false">Dark</button>
        <button class="doc-mode-btn" data-mode="auto" data-active="false">Auto</button>
      </div>
      <ul class="docs-links">
        <li><a href="#quickstart">Quick start</a></li>
        <li><a href="#wrappers">Use with wrappers</a></li>
        <li><a href="#customization">Event customization</a></li>
        <li><a href="#i18n">Localization</a></li>
        <li><a href="#interactions">Interactions</a></li>
        <li><a href="#demo">Live demo</a></li>
      </ul>
    </aside>

    <main class="docs-main">
      <section class="doc-hero">
        <p class="doc-hero-kicker">Framework agnostic</p>
        <h2>Ship one calendar, integrate everywhere</h2>
        <p>
          Calendriery is vanilla by default. The wrapper section below shows practical patterns
          for React, Vue, Svelte, Angular, and a compatibility wrapper for migrations.
        </p>
      </section>

      <section id="quickstart" class="doc-card">
        <h2>Quick start</h2>
        <p>Install and render your first calendar.</p>
        <div class="framework-controls pm-controls">
          <span>Package manager</span>
          <button class="pm-btn" data-pm="npm" data-active="true">npm</button>
          <button class="pm-btn" data-pm="pnpm" data-active="false">pnpm</button>
          <button class="pm-btn" data-pm="yarn" data-active="false">yarn</button>
          <button class="pm-btn" data-pm="bun" data-active="false">bun</button>
        </div>
        <div class="doc-code"><pre><code id="install-snippet"></code></pre></div>
        <div class="doc-code"><pre><code>${escapeHtml(quickStartExample)}</code></pre></div>
      </section>

      <section id="wrappers" class="doc-card">
        <h2>Use with wrappers</h2>
        <p>
          Pick runtime and copy the wrapper that matches your stack. The React compatibility
          wrapper is useful when replacing react-big-calendar incrementally.
        </p>
        <div class="framework-controls runtime-controls">
          <span>Runtime</span>
          <button class="runtime-btn" data-runtime="ts" data-active="true">TypeScript</button>
          <button class="runtime-btn" data-runtime="js" data-active="false">JavaScript</button>
        </div>
        <div class="framework-grid">
          ${wrapperCard("react", "React wrapper")}
          ${wrapperCard("compat", "React compat wrapper")}
          ${wrapperCard("vue", "Vue wrapper")}
          ${wrapperCard("svelte", "Svelte wrapper")}
          ${wrapperCard("angular", "Angular wrapper")}
        </div>
      </section>

      <section id="customization" class="doc-card">
        <h2>Event customization</h2>
        <p>
          Use <code>eventRenderer</code> and <code>eventPropGetter</code> for full visual control,
          and define <code>minDate</code>/<code>maxDate</code> navigation boundaries.
        </p>
        <div class="doc-code"><pre><code>${escapeHtml(eventCustomizationExample)}</code></pre></div>
      </section>

      <section id="i18n" class="doc-card">
        <h2>Localization</h2>
        <p>Override UI copy and title generation with native Intl dates.</p>
        <div class="doc-code"><pre><code>${escapeHtml(i18nExample)}</code></pre></div>
      </section>

      <section id="interactions" class="doc-card interaction-code-wrap">
        <h2>Interaction handlers</h2>
        <p>Wire event clicks, slot selection, and navigation callbacks.</p>
        <div class="framework-controls runtime-controls">
          <span>Runtime</span>
          <button class="interaction-lang-btn" data-runtime="ts" data-active="true">TypeScript</button>
          <button class="interaction-lang-btn" data-runtime="js" data-active="false">JavaScript</button>
        </div>
        <div class="doc-code"><pre><code id="interaction-snippet"></code></pre></div>
      </section>

      <section id="demo" class="doc-card">
        <h2>Live demo</h2>
        <p>Try selecting slots and clicking events to validate wrapper callbacks.</p>
        <div class="demo-layout">
          <div class="demo-calendar-pane">
            <div id="calendar-demo"></div>
          </div>
          <div class="demo-info-pane">
            <section class="event-log-wrap">
              <h3>Event log</h3>
              <p>Latest interactions from the calendar.</p>
              <ul class="event-log" id="event-log"></ul>
            </section>
          </div>
        </div>
      </section>
    </main>
  </div>
`;

let selectedRuntime: Runtime = "ts";
let selectedPm: Pm = "npm";
let selectedDocMode: DocMode = readStoredDocMode();
let demoCalendar: Calendriery | null = null;

const installSnippet = app.querySelector<HTMLElement>("#install-snippet");
const interactionSnippet = app.querySelector<HTMLElement>(
  "#interaction-snippet",
);

if (!installSnippet || !interactionSnippet) {
  throw new Error("Missing snippet containers");
}

const updateInstallSnippet = (): void => {
  installSnippet.textContent = PM_INSTALL[selectedPm];
};

const updateRuntimeSnippets = (): void => {
  const wrapperBlocks = app.querySelectorAll<HTMLElement>(
    "[data-wrapper-code]",
  );
  wrapperBlocks.forEach((node) => {
    const key = node.dataset.wrapperCode as WrapperKey | undefined;
    if (!key) {
      return;
    }
    node.textContent = WRAPPER_SNIPPETS[key][selectedRuntime];
  });
  interactionSnippet.textContent = INTERACTION_SNIPPETS[selectedRuntime];
};

app.querySelectorAll<HTMLButtonElement>(".pm-btn").forEach((button) => {
  button.addEventListener("click", () => {
    selectedPm = button.dataset.pm as Pm;
    app.querySelectorAll<HTMLButtonElement>(".pm-btn").forEach((node) => {
      node.dataset.active = String(node === button);
    });
    updateInstallSnippet();
  });
});

const bindRuntimeButtons = (selector: string): void => {
  app.querySelectorAll<HTMLButtonElement>(selector).forEach((button) => {
    button.addEventListener("click", () => {
      selectedRuntime = button.dataset.runtime as Runtime;
      app.querySelectorAll<HTMLButtonElement>(`${selector}`).forEach((node) => {
        node.dataset.active = String(node === button);
      });
      updateRuntimeSnippets();
    });
  });
};

bindRuntimeButtons(".runtime-btn");
bindRuntimeButtons(".interaction-lang-btn");
bindDocModeButtons();
applyDocMode(selectedDocMode);
updateInstallSnippet();
updateRuntimeSnippets();
initCopyButtons();

const eventLog = app.querySelector<HTMLUListElement>("#event-log");
if (!eventLog) {
  throw new Error("Missing #event-log");
}

const logEvent = (title: string, detail: string): void => {
  const item = document.createElement("li");
  const at = new Date().toLocaleTimeString();
  item.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span><small>${escapeHtml(at)}</small>`;
  eventLog.prepend(item);
  while (eventLog.children.length > 8) {
    eventLog.removeChild(eventLog.lastElementChild as Node);
  }
};

const demoEvents: CalendarEvent[] = [
  {
    id: "evt-1",
    title: "Design sync",
    start: new Date("2026-04-06T09:30:00"),
    end: new Date("2026-04-06T10:15:00"),
    color: "#1d4ed8",
    meta: { priority: "high" },
  },
  {
    id: "evt-2",
    title: "Planning",
    start: new Date("2026-04-07T14:00:00"),
    end: new Date("2026-04-07T15:00:00"),
    color: "#0f766e",
  },
  {
    id: "evt-3",
    title: "Retro",
    start: new Date("2026-04-08T11:00:00"),
    end: new Date("2026-04-08T11:45:00"),
    color: "#b45309",
  },
];

const calendarRoot = app.querySelector<HTMLElement>("#calendar-demo");
if (!calendarRoot) {
  throw new Error("Missing #calendar-demo");
}

demoCalendar = new Calendriery(calendarRoot, {
  initialDate: new Date("2026-04-06T00:00:00"),
  initialView: "week",
  colorMode: selectedDocMode,
  minDate: new Date("2026-04-01"),
  maxDate: new Date("2026-04-30"),
  events: demoEvents,
  eventPropGetter: (event) => ({
    className: event.meta?.priority === "high" ? "demo-event-priority" : "",
    style:
      event.meta?.priority === "high" ? { borderWidth: "2px" } : undefined,
  }),
  eventRenderer: ({ event, view, defaultLabel }) => {
    if (view === "agenda" || view === "month") {
      return defaultLabel;
    }
    return `<strong>${escapeHtml(event.title)}</strong><span>${view.toUpperCase()}</span>`;
  },
  onEventClick: (event) => logEvent("onEventClick", event.title),
  onSelectSlot: (selection) =>
    logEvent("onSelectSlot", selectionSummary(selection)),
  onRangeChange: (range, view) =>
    logEvent(
      "onRangeChange",
      `${view} ${range.start.toISOString()} -> ${range.end.toISOString()}`,
    ),
  onView: (view) => logEvent("onView", view),
  onNavigate: (date, view, action) =>
    logEvent("onNavigate", `${action} ${view} ${date.toISOString()}`),
});

window.addEventListener("beforeunload", () => {
  demoCalendar?.destroy();
  demoCalendar = null;
});

function wrapperCard(key: WrapperKey, title: string): string {
  return `
    <section>
      <div class="framework-head">
        <h3>${title}</h3>
      </div>
      <div class="doc-code"><pre><code data-wrapper-code="${key}"></code></pre></div>
    </section>
  `;
}

function initCopyButtons(): void {
  const snippetBlocks = document.querySelectorAll<HTMLElement>(".doc-code");

  snippetBlocks.forEach((block) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-btn copy-btn-floating";
    button.textContent = "Copy";

    button.addEventListener("click", async () => {
      const code = block.querySelector<HTMLElement>("code");
      if (!code) {
        return;
      }

      const text = code.textContent ?? "";
      if (!text.trim()) {
        return;
      }

      const copied = await copyToClipboard(text);
      if (!copied) {
        button.textContent = "Failed";
        window.setTimeout(() => {
          button.textContent = "Copy";
        }, 1200);
        return;
      }

      button.textContent = "Copied";
      window.setTimeout(() => {
        button.textContent = "Copy";
      }, 1200);
    });

    block.append(button);
  });
}

function bindDocModeButtons(): void {
  const modeButtons = document.querySelectorAll<HTMLButtonElement>(
    ".doc-mode-btn",
  );
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode as DocMode;
      selectedDocMode = mode;
      applyDocMode(mode);
      try {
        window.localStorage.setItem(DOC_MODE_STORAGE_KEY, mode);
      } catch {
        // Ignore storage failures in restricted environments.
      }
    });
  });
}

function applyDocMode(mode: DocMode): void {
  document.documentElement.dataset.docMode = mode;
  document
    .querySelectorAll<HTMLButtonElement>(".doc-mode-btn")
    .forEach((button) => {
      button.dataset.active = String(button.dataset.mode === mode);
    });
  demoCalendar?.setColorMode(mode);
}

function readStoredDocMode(): DocMode {
  try {
    const value = window.localStorage.getItem(DOC_MODE_STORAGE_KEY);
    if (value === "light" || value === "dark" || value === "auto") {
      return value;
    }
  } catch {
    // Ignore storage failures and fallback to auto.
  }
  return "auto";
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Ignore and try legacy fallback below.
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "true");
  area.style.position = "fixed";
  area.style.opacity = "0";
  area.style.pointerEvents = "none";
  document.body.append(area);
  area.select();

  let success = false;
  try {
    success = document.execCommand("copy");
  } catch {
    success = false;
  }

  area.remove();
  return success;
}

function selectionSummary(selection: CalendarSlotSelection): string {
  return `${selection.view} ${selection.start.toISOString()} -> ${selection.end.toISOString()}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
