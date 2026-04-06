export const installExample = `npm i calendriery`;

export const quickStartExample = `import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

const calendar = new Calendriery(document.getElementById('calendar'), {
  initialView: 'week',
  stepMinutes: 30,
  events: [
    {
      id: 'evt-1',
      title: 'Demo Event',
      start: new Date('2026-04-06T09:00:00'),
      end: new Date('2026-04-06T10:00:00'),
    },
  ],
  onSelectSlot: ({ start, end }) => {
    // open your modal/form with native Date values
    console.log('Create event from', start, 'to', end);
  },
});`;

export const themeByApiExample = `const preset = {
  page: {
    light: {
      '--doc-bg': '#f2fbff',
      '--doc-ink': '#0b2a38',
      '--doc-accent': '#0b6a86',
    },
    dark: {
      '--doc-bg': '#071620',
      '--doc-ink': '#d4ecf7',
      '--doc-accent': '#5ed6ff',
    },
  },
  calendar: {
    light: {
      accent: '#0c4a6e',
      accentSoft: '#e0f2fe',
      border: '#bae6fd',
    },
    dark: {
      accent: '#67d6ff',
      accentSoft: '#1b3f57',
      border: '#24506a',
      surface: '#0d2635',
      text: '#d9f0fb',
    },
  },
};

const mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

Object.entries(preset.page[mode]).forEach(([cssVar, value]) => {
  document.documentElement.style.setProperty(cssVar, value);
});

calendar.setColorMode('auto');
calendar.resetTheme();
calendar.setTheme(preset.calendar[mode]);`;

export const themeByCssExample = `:root {
  --doc-bg: #f2fbff;
  --doc-ink: #0b2a38;
  --doc-accent: #0b6a86;
}

.my-calendar {
  --vc-accent: #0c4a6e;
  --vc-accent-soft: #e0f2fe;
  --vc-border: #bae6fd;
}

@media (prefers-color-scheme: dark) {
  :root {
    --doc-bg: #071620;
    --doc-ink: #d4ecf7;
    --doc-accent: #5ed6ff;
  }

  .my-calendar {
    --vc-surface: #0d2635;
    --vc-text: #d9f0fb;
    --vc-accent: #67d6ff;
    --vc-border: #24506a;
  }
}`;

export const i18nExample = `const calendar = new Calendriery(root, {
  locale: 'es-ES',
  messages: {
    today: 'Hoy',
    prev: 'Anterior',
    next: 'Siguiente',
    month: 'Mes',
    week: 'Semana',
    day: 'Dia',
    agenda: 'Agenda',
    title: ({ view, defaultTitle }) =>
      view === 'month' ? 'Calendario: ' + defaultTitle : defaultTitle,
  },
});`;

export const reactWrapperExample = `import { useEffect, useRef } from 'react';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

export function CalendarReact({ events }) {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const calendar = new Calendriery(rootRef.current, {
      events,
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });

    return () => calendar.destroy();
  }, [events]);

  return <div ref={rootRef} />;
}`;

export const reactWrapperExampleJs = `import { useEffect, useRef } from 'react';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

export function CalendarReact({ events }) {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!rootRef.current) return;
    const calendar = new Calendriery(rootRef.current, {
      events,
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });

    return () => calendar.destroy();
  }, [events]);

  return <div ref={rootRef} />;
}`;

export const vueWrapperExample = `<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

const root = ref();
let calendar;

onMounted(() => {
  calendar = new Calendriery(root.value, {
    onSelectSlot: ({ start, end }) => console.log(start, end),
  });
});

onBeforeUnmount(() => calendar?.destroy());
</script>

<template><div ref="root" /></template>`;

export const vueWrapperExampleJs = `<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

const root = ref();
let calendar;

onMounted(() => {
  calendar = new Calendriery(root.value, {
    onSelectSlot: ({ start, end }) => console.log(start, end),
  });
});

onBeforeUnmount(() => calendar?.destroy());
</script>

<template><div ref="root" /></template>`;

export const svelteWrapperExample = `<script>
  import { onMount } from 'svelte';
  import { Calendriery } from 'calendriery';
  import 'calendriery/style.css';

  let root;
  let calendar;

  onMount(() => {
    calendar = new Calendriery(root, {
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });

    return () => calendar.destroy();
  });
</script>

<div bind:this={root}></div>`;

export const svelteWrapperExampleJs = `<script>
  import { onMount } from 'svelte';
  import { Calendriery } from 'calendriery';
  import 'calendriery/style.css';

  let root;
  let calendar;

  onMount(() => {
    calendar = new Calendriery(root, {
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });

    return () => calendar.destroy();
  });
</script>

<div bind:this={root}></div>`;

export const angularWrapperExample = `import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

@Component({ selector: 'app-calendar', template: '<div #host></div>' })
export class CalendarComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;
  private calendar?: Calendriery;

  ngAfterViewInit() {
    this.calendar = new Calendriery(this.host.nativeElement, {
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });
  }

  ngOnDestroy() { this.calendar?.destroy(); }
}`;

export const angularWrapperExampleJs = `import { Component, ElementRef, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Calendriery } from 'calendriery';
import 'calendriery/style.css';

@Component({ selector: 'app-calendar', template: '<div #host></div>' })
export class CalendarComponent implements OnInit, OnDestroy {
  @ViewChild('host', { static: true }) host;
  calendar;

  ngOnInit() {
    this.calendar = new Calendriery(this.host.nativeElement, {
      onSelectSlot: ({ start, end }) => console.log(start, end),
    });
  }

  ngOnDestroy() { this.calendar?.destroy(); }
}`;

export const interactionHandlersExample = `const calendar = new Calendriery(root, {
  onEventClick: (event) => {
    console.log('event click', event.title, event.start, event.end);
  },
  onSelectSlot: (selection) => {
    console.log('slot selection', selection.start, selection.end, selection.view);
  },
  onSelectionPreview: (selection) => {
    if (!selection) {
      console.log('preview idle');
      return;
    }

    console.log('preview', selection.start, selection.end, selection.slots.length);
  },
  onNavigate: (date) => console.log('navigate', date),
  onViewChange: (view) => console.log('view', view),
});`;

export const interactionHandlersExampleJs = `const calendar = new Calendriery(root, {
  onEventClick: (event) => {
    console.log('event click', event.title, event.start, event.end);
  },
  onSelectSlot: (selection) => {
    console.log('slot selection', selection.start, selection.end, selection.view);
  },
  onSelectionPreview: (selection) => {
    if (!selection) {
      console.log('preview idle');
      return;
    }

    console.log('preview', selection.start, selection.end, selection.slots.length);
  },
  onNavigate: (date) => console.log('navigate', date),
  onViewChange: (view) => console.log('view', view),
});`;
