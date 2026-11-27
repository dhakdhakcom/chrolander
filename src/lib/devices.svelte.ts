import { isValidId, newId } from './url';

/*
 * Chrome doesn't tell extensions which devices share a profile, so each install registers
 * itself. Its id is kept in chrome.storage.local (key `D`), and a small entry is synced
 * so the other installs can list it:
 *   d:<id>  -> { n: name, t: last seen, in days since 1970 }
 * One key per device, so two devices writing at once never overwrite each other.
 */
const LOCAL_KEY = 'D';
const PREFIX = 'd:';
export const MAX_DEVICE_NAME = 40;

interface CompactDevice {
  n: string;
  t: number;
}

export interface Device {
  id: string;
  name: string;
  /** Day (since 1970) this device last opened Chrolander. */
  lastSeen: number;
}

const today = () => Math.floor(Date.now() / 86_400_000);

/** A starting name from the operating system, e.g. "Windows PC". */
function defaultName(): string {
  const p = ((navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (p.includes('win')) return 'Windows PC';
  if (p.includes('mac')) return 'Mac';
  if (p.includes('cros') || p.includes('chrome os')) return 'Chromebook';
  if (p.includes('linux')) return 'Linux PC';
  return 'Computer';
}

/** "Used today", "Used yesterday", "Used 5 days ago". */
export function lastSeenText(d: Device): string {
  const days = today() - d.lastSeen;
  if (days <= 0) return 'Used today';
  if (days === 1) return 'Used yesterday';
  if (days < 60) return `Used ${days} days ago`;
  return `Used ${Math.round(days / 30)} months ago`;
}

function parse(id: string, raw: unknown): Device | null {
  const d = raw as Partial<CompactDevice> | undefined;
  if (!isValidId(id) || !d || typeof d.n !== 'string') return null;
  return { id, name: d.n.slice(0, MAX_DEVICE_NAME) || 'Computer', lastSeen: typeof d.t === 'number' ? d.t : 0 };
}

class DeviceStore {
  /** This install's id. Empty until init() resolves. */
  thisId = $state('');
  devices = $state<Device[]>([]);

  /** Most recently seen first, this device at the top. */
  sorted = $derived(
    [...this.devices].sort((a, b) => (a.id === this.thisId ? -1 : b.id === this.thisId ? 1 : b.lastSeen - a.lastSeen || a.name.localeCompare(b.name))),
  );

  #ready: Promise<void> | null = null;

  init(): Promise<void> {
    return (this.#ready ??= this.#init());
  }

  async #init(): Promise<void> {
    const [loc, all] = await Promise.all([chrome.storage.local.get(LOCAL_KEY), chrome.storage.sync.get(null)]);
    let id = loc[LOCAL_KEY] as string | undefined;
    if (!isValidId(id)) {
      id = newId();
      await chrome.storage.local.set({ [LOCAL_KEY]: id });
    }
    this.thisId = id;
    this.devices = this.#read(all);
    const me = this.devices.find((d) => d.id === id);
    if (!me) {
      const taken = new Set(this.devices.map((d) => d.name));
      const base = defaultName();
      let name = base;
      for (let n = 2; taken.has(name); n++) name = `${base} ${n}`;
      this.#write({ id, name, lastSeen: today() });
    } else if (me.lastSeen !== today()) {
      this.#write({ ...me, lastSeen: today() });
    }
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      for (const [k, c] of Object.entries(changes)) {
        if (!k.startsWith(PREFIX)) continue;
        const did = k.slice(PREFIX.length);
        const d = parse(did, c.newValue);
        const rest = this.devices.filter((x) => x.id !== did);
        // Forgotten on another device but still here: register again.
        if (!d && did === this.thisId) {
          const self = this.devices.find((x) => x.id === did);
          if (self) this.#write(self);
          continue;
        }
        this.devices = d ? [...rest, d] : rest;
      }
    });
  }

  #read(all: Record<string, unknown>): Device[] {
    return Object.entries(all)
      .filter(([k]) => k.startsWith(PREFIX))
      .map(([k, v]) => parse(k.slice(PREFIX.length), v))
      .filter((d): d is Device => !!d);
  }

  #write(d: Device): void {
    this.devices = [...this.devices.filter((x) => x.id !== d.id), d];
    const item: CompactDevice = { n: d.name, t: d.lastSeen };
    void chrome.storage.sync.set({ [PREFIX + d.id]: item }).catch(() => {
      /* sync full: the device still works, it just isn't listed elsewhere */
    });
  }

  get(id: string): Device | undefined {
    return this.devices.find((d) => d.id === id);
  }

  /** Display name, with "(this device)" for the current one. */
  label(id: string): string {
    const d = this.get(id);
    const name = d?.name ?? 'Removed device';
    return id === this.thisId ? `${name} (this device)` : name;
  }

  rename(id: string, name: string): void {
    const d = this.get(id);
    const n = name.trim().slice(0, MAX_DEVICE_NAME);
    if (!d || !n || n === d.name) return;
    this.#write({ ...d, name: n });
  }

  /** Remove another device from the list (it registers again if it opens Chrolander). */
  forget(id: string): void {
    if (id === this.thisId) return;
    this.devices = this.devices.filter((d) => d.id !== id);
    void chrome.storage.sync.remove(PREFIX + id);
  }
}

export const deviceStore = new DeviceStore();
