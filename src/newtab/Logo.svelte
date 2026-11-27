<script lang="ts">
  let { size = 36 }: { size?: number } = $props();
</script>

<!-- Three saved tiles and a landing target: where your next tab lands. -->
<svg viewBox="0 0 128 128" width={size} height={size} aria-hidden="true" class="shrink-0">
  <defs>
    <linearGradient id="cl-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3b82f6" />
      <stop offset="0.55" stop-color="#6366f1" />
      <stop offset="1" stop-color="#a855f7" />
    </linearGradient>
    <linearGradient id="cl-shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22" />
      <stop offset="1" stop-color="#fff" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="30" fill="url(#cl-bg)" />
  <rect width="128" height="64" rx="30" fill="url(#cl-shine)" />
  <rect x="26" y="26" width="32" height="32" rx="9" fill="#fff" />
  <rect x="70" y="26" width="32" height="32" rx="9" fill="#fff" fill-opacity=".72" />
  <rect x="26" y="70" width="32" height="32" rx="9" fill="#fff" fill-opacity=".72" />
  <circle cx="86" cy="86" r="14" fill="none" stroke="#fff" stroke-width="5" />
  <circle cx="86" cy="86" r="5" fill="#fff" />
</svg>
