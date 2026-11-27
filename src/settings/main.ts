import { mount } from 'svelte';
import '../app.css';
import { applyCachedTheme, settingsStore } from '../lib/settings.svelte';
import Settings from './Settings.svelte';

applyCachedTheme();
void settingsStore.init();

mount(Settings, { target: document.getElementById('app')! });
