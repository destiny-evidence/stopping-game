<script>
	import { draw } from 'svelte/transition';

	import { extent } from 'd3-array';
	import { scaleLinear } from 'd3-scale';
	import { line, curveBasis } from 'd3-shape';

	// props
	export let data;
  export let show;
  export let lim;

  console.log(lim)

  let run = data.run.slice(0, lim);
  let xmax = Math.max.apply(null, data.run.map(d => d.screened_order));

	// scales
	const xScale = scaleLinear()
		.domain(extent([0,xmax]))
		.range([5, 95]);

	const yScale = scaleLinear()
		.domain(extent(run.map(d => d.cr)))
		.range([5, 75]);

	// the path generator
	const pathLine = line()
		.x(d => xScale(d.screened_order))
		.y(d => yScale(d.cr))
		.curve(curveBasis);
</script>

<svg viewBox="0 0 100 100">
	{#if (show)}
		<path
					d={pathLine(run)} />
	{/if}
</svg>

<style>
	path {
		stroke: purple;
		stroke-width: 0.5;
		fill: none;
		stroke-linecap: round;
	}
</style>
