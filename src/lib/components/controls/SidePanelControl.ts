import { type IControl, Map } from 'maplibre-gl';
import { mount, unmount } from 'svelte';

import SidePanelElement from '$lib/components/controls/SidePanelElement.svelte';
import type { MapState } from '$lib/state/MapState.svelte';

export class SidePanelControl implements IControl {
  #container: HTMLDivElement | undefined;
  #component: SidePanelElement | undefined;
  #state: MapState;

  constructor(state: MapState) {
    this.#state = state;
  }

  onAdd(map: Map): HTMLElement {
    this.#container = document.createElement('div');
    this.#container.className = 'maplibregl-ctrl';

    this.#component = mount(SidePanelElement, {
      target: this.#container,
      props: {
        map,
        mapState: this.#state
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
