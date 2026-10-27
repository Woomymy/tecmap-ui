import { type IControl, Map } from 'maplibre-gl';
import { mount, unmount } from 'svelte';

import HistoryControlElement from '#lib/components/controls/HistoryControlElement.svelte';
import type { MapState } from '#lib/state/MapState.svelte.js';

export class HistoryControl implements IControl {
  #container: HTMLDivElement | undefined;
  #component: HistoryControlElement | undefined;
  #mapState: MapState;

  constructor(state: MapState) {
    this.#mapState = state;
  }

  onAdd(map: Map): HTMLElement {
    this.#container = document.createElement('div');
    this.#container.className = 'maplibregl-ctrl';

    this.#component = mount(HistoryControlElement, {
      target: this.#container,
      props: {
        map,
        mapState: this.#mapState
      }
    });
    return this.#container;
  }

  onRemove(): void {
    this.#container?.remove();
    this.#container = undefined;

    if (this.#component) {
      unmount(this.#component);
      this.#component = undefined;
    }
  }

  getDefaultPosition?: (() => 'top-left') | undefined;
}
