<script lang="ts" module>
  import type { IconName } from './Icon.svelte';

  export interface MenuItem {
    label: string;
    icon?: IconName;
    /** A colour dot in place of the icon (CSS colour, or null for the "default" ring). */
    swatch?: string | null;
    action?: () => void;
    danger?: boolean;
    /** Shown as a checkbox (true/false) or a radio-style check mark in a submenu. */
    checked?: boolean;
    /** Opens a nested menu instead of running an action. */
    submenu?: MenuItem[];
  }
</script>

<script lang="ts">
  import { flushSync } from 'svelte';
  import Icon from './Icon.svelte';

  let { items, label, id }: { items: MenuItem[]; label: string; id: string } = $props();
  let menu: HTMLElement;
  const subs: Record<string, HTMLElement> = $state({});
  /**
   * Items are rendered only while the menu is open. Every card has its own menu, so
   * rendering them all up front cost tens of thousands of DOM nodes on a big layout.
   */
  let isOpen = $state(false);

  /** Open from outside, e.g. on right-click of the card. */
  export function open(): void {
    menu.showPopover();
    (menu.querySelector(':scope > button') as HTMLButtonElement | null)?.focus();
  }

  function closeSubs(except?: string) {
    for (const [k, el] of Object.entries(subs)) if (k !== except && el?.matches(':popover-open')) el.hidePopover();
  }

  function openSub(key: string, focus: boolean) {
    closeSubs(key);
    const el = subs[key];
    if (!el) return;
    if (!el.matches(':popover-open')) el.showPopover();
    if (focus) ((el.querySelector('[aria-checked="true"]') ?? el.querySelector('button')) as HTMLButtonElement | null)?.focus();
  }

  function run(item: MenuItem) {
    menu.hidePopover();
    item.action?.();
  }

  function moveFocus(e: KeyboardEvent, container: HTMLElement) {
    const buttons = [...container.querySelectorAll(':scope > button')] as HTMLButtonElement[];
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') buttons[(i + 1) % buttons.length]?.focus();
    else if (e.key === 'ArrowUp') buttons[(i - 1 + buttons.length) % buttons.length]?.focus();
    else return false;
    e.preventDefault();
    return true;
  }

  function onKeydown(e: KeyboardEvent) {
    if (moveFocus(e, menu)) return;
    const key = (document.activeElement as HTMLElement | null)?.dataset.sub;
    if (key && e.key === 'ArrowRight') {
      e.preventDefault();
      openSub(key, true);
    }
  }

  function onSubKeydown(e: KeyboardEvent, key: string) {
    e.stopPropagation();
    if (moveFocus(e, subs[key])) return;
    if (e.key === 'ArrowLeft' || e.key === 'Escape') {
      e.preventDefault();
      subs[key].hidePopover();
      (menu.querySelector(`[data-sub="${key}"]`) as HTMLButtonElement | null)?.focus();
    }
  }

  const itemClass =
    'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)] focus-visible:outline-none';
</script>

{#snippet lead(item: MenuItem)}
  {#if item.swatch !== undefined}
    <span
      class="size-4 shrink-0 rounded-full border {item.swatch ? 'border-black/10 dark:border-white/15' : 'border-[var(--muted)] bg-[var(--surface)]'}"
      style={item.swatch ? `background:${item.swatch}` : ''}
      aria-hidden="true"
    ></span>
  {:else if item.icon}
    <Icon name={item.icon} class="size-4 shrink-0 {item.danger ? '' : 'text-[var(--muted)]'}" />
  {:else}
    <span class="size-4 shrink-0" aria-hidden="true"></span>
  {/if}
{/snippet}

<button
  type="button"
  class="flex size-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--border)] hover:text-[var(--text)]"
  style="anchor-name: --menu-{id}"
  popovertarget="menu-{id}"
  aria-label={label}
  aria-haspopup="menu"
  onclick={(e) => e.stopPropagation()}
>
  <svg viewBox="0 0 16 16" class="size-4" fill="currentColor" aria-hidden="true"
    ><circle cx="3.5" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" /><circle cx="12.5" cy="8" r="1.3" /></svg>
</button>

<div
  bind:this={menu}
  id="menu-{id}"
  popover="auto"
  role="menu"
  tabindex="-1"
  class="menu m-0 min-w-48 max-w-72 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] shadow-lg"
  style="position-anchor: --menu-{id}"
  onkeydown={onKeydown}
  onbeforetoggle={(e) => {
    // Render the items before the popover shows, so open() can focus the first one.
    if (e.newState === 'open') flushSync(() => (isOpen = true));
  }}
  ontoggle={(e) => {
    if (e.newState === 'closed') {
      closeSubs();
      isOpen = false;
    } else if (!menu.contains(document.activeElement)) (menu.querySelector(':scope > button') as HTMLButtonElement | null)?.focus();
  }}
>
  {#if isOpen}
  {#each items as item, n (`${n}:${item.label}`)}
    {#if item.submenu}
      {@const key = `s${n}`}
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        data-sub={key}
        class="{itemClass} has-[+div:popover-open]:bg-[var(--surface-2)]"
        style="anchor-name: --sub-{id}-{key}"
        onmouseenter={() => openSub(key, false)}
        onclick={() => openSub(key, true)}
        >{@render lead(item)}<span class="flex-1 truncate">{item.label}</span><Icon
          name="chevronRight"
          class="size-3.5 shrink-0 text-[var(--muted)]"
        /></button
      >
      <div
        bind:this={subs[key]}
        popover="manual"
        role="menu"
        tabindex="-1"
        aria-label={item.label}
        class="submenu m-0 min-w-40 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] shadow-lg"
        style="position-anchor: --sub-{id}-{key}"
        onkeydown={(e) => onSubKeydown(e, key)}
      >
        {#each item.submenu as sub, m (`${m}:${sub.label}`)}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={!!sub.checked}
            class={itemClass}
            onclick={() => run(sub)}
            >{@render lead(sub)}<span class="flex-1 truncate">{sub.label}</span>{#if sub.checked}<Icon
                name="check"
                class="size-3.5 shrink-0 text-[var(--accent)]"
              />{/if}</button
          >
        {/each}
      </div>
    {:else}
      <button
        type="button"
        role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
        aria-checked={item.checked === undefined ? undefined : item.checked}
        class="{itemClass} {item.danger ? 'text-red-600 dark:text-red-400' : ''}"
        onmouseenter={() => closeSubs()}
        onclick={() => run(item)}
        >{@render lead(item)}<span class="flex-1 truncate">{item.label}</span>{#if item.checked !== undefined}<span
            class="flex size-4 shrink-0 items-center justify-center rounded border {item.checked
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
              : 'border-[var(--muted)]'}"
            aria-hidden="true">{#if item.checked}<Icon name="check" class="size-3" />{/if}</span
          >{/if}</button
      >
    {/if}
  {/each}
  {/if}
</div>

<style>
  .menu {
    position: fixed;
    inset: auto;
    top: anchor(bottom);
    right: anchor(right);
    margin-top: 4px;
    position-try-fallbacks: flip-block;
  }
  .submenu {
    position: fixed;
    inset: auto;
    top: anchor(top);
    left: anchor(right);
    margin: -5px 0 0 6px;
    position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline;
  }
</style>
