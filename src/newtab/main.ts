import { mount } from 'svelte';
import '../app.css';
import { applyCachedTheme, settingsStore } from '../lib/settings.svelte';
import App from './App.svelte';

applyCachedTheme();
void settingsStore.init();

mount(App, { target: document.getElementById('app')! });
