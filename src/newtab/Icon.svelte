<script lang="ts" module>
  // 16×16, 1.6px stroke line icons drawn for Chrolander.
  const PATHS = {
    edit: 'M10.5 2.5l3 3L6 13H3v-3l7.5-7.5zM9 4l3 3',
    refresh: 'M13.5 8A5.5 5.5 0 1 1 11.9 4.1M13.5 2v3h-3',
    move: 'M2.5 4.5h4l1.5 1.5h5.5v7h-11zM7 9.5h4M9.5 8l1.5 1.5L9.5 11',
    trash: 'M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.7 9h6.6l.7-9M6.7 7v4.5M9.3 7v4.5',
    plus: 'M8 3v10M3 8h10',
    rename: 'M2.5 4.5h7M2.5 8h5M2.5 11.5h4M10 13.5l4-4-1.5-1.5-4 4V13.5z',
    up: 'M8 13V3M4 7l4-4 4 4',
    down: 'M8 3v10M4 9l4 4 4-4',
    left: 'M13 8H3M7 4 3 8l4 4',
    right: 'M3 8h10M9 4l4 4-4 4',
    palette: 'M8 2.5a5.5 5.5 0 1 0 0 11c.9 0 1.3-.6 1.3-1.2 0-.8-.7-1.1-.7-1.8 0-.6.5-1 1.1-1h1.4a2.4 2.4 0 0 0 2.4-2.4C13.5 4.6 11.1 2.5 8 2.5zM5 7.2h.01M6.8 5h.01M9.6 5h.01',
    device: 'M2.5 3.5h11v7.5h-11zM6 13.5h4M8 11v2.5',
    devices: 'M1.5 3.5h9v6.5h-9zM4 12.5h4M6 10v2.5M12 6h2.5v7.5H12z',
    openAll: 'M9 2.5h4.5V7M13.5 2.5 7.5 8.5M11.5 9.5v4h-9v-9h4',
    check: 'M3 8.5l3.2 3L13 4.5',
    chevronRight: 'M6 3.5l4.5 4.5L6 12.5',
    restore: 'M3 6.5h6.5a3.5 3.5 0 0 1 0 7H6M5.5 3.5 2.5 6.5l3 3',
    section: 'M2.5 3.5h11v3h-11zM2.5 9h11v3.5h-11z',
    window: 'M2.5 3.5h11v9h-11zM2.5 6h11',
    collapseAll: 'M4.5 2.5 8 6l3.5-3.5M4.5 13.5 8 10l3.5 3.5',
    expandAll: 'M4.5 5.5 8 2l3.5 3.5M4.5 10.5 8 14l3.5-3.5',
  } as const;
  export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
  let { name, class: cls = 'size-4' }: { name: IconName; class?: string } = $props();
</script>

<svg viewBox="0 0 16 16" class={cls} fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
  ><path d={PATHS[name]} /></svg
>
