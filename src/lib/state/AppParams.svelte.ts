import { SvelteMap } from 'svelte/reactivity';

export enum AppParamsKeys {
  selectedVehicleId = 'selectedVehicleId',
  selectedStopId = 'selectedStopId'
}

type AppParamsSnapshot = [AppParamsKeys, string][];

export class AppParams {
  params = new SvelteMap<AppParamsKeys, string>();
  history: AppParamsSnapshot[] = [];
  historyIdx = $state(0);

  canBack = $derived(this.historyIdx !== 0);
  canForward = $derived(this.historyIdx !== this.history.length - 1);

  constructor() {
    this.pushState();
  }

  get(key: AppParamsKeys): string | undefined {
    return this.params.get(key);
  }

  set(key: AppParamsKeys, value: string) {
    this.params.set(key, value);
  }

  delete(key: AppParamsKeys) {
    this.params.delete(key);
  }

  pushState() {
    const historyMaxIdx = this.history.length - 1;

    // Remove the forward part of the history and start from "now"
    if (this.historyIdx !== historyMaxIdx) {
      const newHistory = this.history.slice(0, this.historyIdx + 1);
      this.history = newHistory;
    }

    this.history.push(Array.from(this.params.entries()));
    this.historyIdx = this.history.length - 1;
  }

  back() {
    this.historyIdx = Math.max(this.historyIdx - 1, 0);
    const snapshot = this.history[this.historyIdx];

    this.#applySnapshot(snapshot);
  }

  forward() {
    const historyMaxIdx = this.history.length - 1;

    this.historyIdx = Math.min(this.historyIdx + 1, historyMaxIdx);
    const snapshot = this.history[this.historyIdx];

    this.#applySnapshot(snapshot);
  }

  #applySnapshot(snapshot: AppParamsSnapshot) {
    this.params.clear();

    for (const [k, v] of snapshot) {
      this.params.set(k, v);
    }
  }

  selectVehicle(id: string | null) {
    this.params.delete(AppParamsKeys.selectedStopId);
    if (id) {
      this.params.set(AppParamsKeys.selectedVehicleId, id);
    } else {
      this.params.delete(AppParamsKeys.selectedVehicleId);
    }
    this.pushState();
  }

  selectStop(id: string | null) {
    this.params.delete(AppParamsKeys.selectedVehicleId);

    if (id) {
      this.params.set(AppParamsKeys.selectedStopId, id);
    } else {
      this.params.delete(AppParamsKeys.selectedStopId);
    }
    this.pushState();
  }
}
