<script lang="ts">
	import { LayerType } from '$lib/enums';
	import type { SidePanelControlState } from './SidePanelControl';

	interface Props {
		state: SidePanelControlState;
	}

	let { state }: Props = $props();
	function onclick() {
		state.value = !state.value;
	}
</script>

<!--<div class="flex flex-row gap-2 rounded bg-white p-2 text-black font-bold">
</div>-->
<button
	class="h-7.25 w-7.25 self-center rounded bg-white text-center text-black shadow-2xl border-gray-300 border-2 hover:bg-blue-400"
    title="Open the side menu"
    aria-label="Open the side menu"
	{onclick}>{state.value ? '>' : '<'}
</button>
