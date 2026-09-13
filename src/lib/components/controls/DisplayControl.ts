import { type IControl, Map, type ControlPosition } from "maplibre-gl";
import { mount, unmount, type Component } from "svelte";

import DisplayControlElement from '$lib/components/controls/DisplayControlElement.svelte';
import type { LayerType } from "$lib/enums";

type SelectValue = { value: LayerType };

export class DisplayControl implements IControl {
    #map: Map | undefined;
    #container: HTMLDivElement | undefined;
    #component: Component | undefined;
    #selectValue: SelectValue;

    constructor(selectValue: SelectValue) {
        this.#selectValue = selectValue;
    }

    onAdd(map: Map): HTMLElement {
        this.#map = map; 
        this.#container = document.createElement('div');
        this.#container.className = 'maplibregl-ctrl';

        this.#component = mount(DisplayControlElement, {
            target: this.#container,
            props: {
                map,
                selectValue: this.#selectValue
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
