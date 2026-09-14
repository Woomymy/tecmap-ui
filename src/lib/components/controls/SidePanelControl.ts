import { type IControl, Map, type ControlPosition } from "maplibre-gl";
import { mount, unmount, type Component } from "svelte";

import SidePanelElement from '$lib/components/controls/SidePanelElement.svelte';

export type SidePanelControlState = { value: boolean; };

export class SidePanelControl implements IControl {
    #map: Map | undefined;
    #container: HTMLDivElement | undefined;
    #component: Component | undefined;
    #state: SidePanelControlState;

    constructor(state: SidePanelControlState) {
        this.#state = state;
    }

    onAdd(map: Map): HTMLElement {
        this.#map = map; 
        this.#container = document.createElement('div');
        this.#container.className = 'maplibregl-ctrl';

        this.#component = mount(SidePanelElement, {
            target: this.#container,
            props: {
                map,
                state: this.#state,
            }
        })
        return this.#container;
    }

    onRemove(): void {
        this.#container?.remove();
        this.#container = undefined;
        this.#map = undefined;
        
        if (this.#component) {
            unmount(this.#component);
            this.#component = undefined;
        }
    }

    getDefaultPosition?: (() => "top-left") | undefined;
}
