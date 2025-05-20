<script>
  import * as d3 from 'd3';

  export let alldata;
  export let lim;
  export let stop;
  export let width = 640;
	export let height = 400;
	export let marginTop = 20;
	export let marginRight = 20;
	export let marginBottom = 30;
	export let marginLeft = 40;

  $: xmax = alldata.length;
  $: data = alldata.slice(0,lim);

  let gx;
	let gy;
  let sData = [];
  let sYData = [];
  let stopAt;

  $: x = d3.scaleLinear([0, xmax - 1], [marginLeft, width - marginRight]);
  $: y = d3.scaleLinear(d3.extent(data), [height - marginBottom, marginTop]);
	$: line = d3.line((d, i) => x(i), y);
  $: yline = d3.line((d) => x(d.x), (d) => y(d.y))
	$: d3.select(gy).call(d3.axisLeft(y));
	$: d3.select(gx).call(d3.axisBottom(x));
  $: if(stop>0){
    stopAt = alldata[stop-1]
    sData = Array(xmax).fill(stopAt)
    sYData = [{'x': stop, 'y': 0},{'x': stop, 'y': data[lim-1]}]
  } else {
    sData = [];
    sYData = [];
  }
  //$: sLine = d3.line([])
</script>
<svg width={width} height={height}>
	<g bind:this={gx} transform="translate(0,{height - marginBottom})" />
	<g bind:this={gy} transform="translate({marginLeft},0)" />
  <path fill="none" stroke="currentColor" stroke-width="1.5" d={line(data)} />
  <g fill="white" stroke="currentColor" stroke-width="1.5">
		{#each data as d, i}
			<circle key={i} cx={x(i)} cy={y(d)} r="2.5" fill="white" />
		{/each}
	</g>
  <path fill="none" stroke="red" stroke-width="1.5" d={line(sData)} />
  <path fill="none" stroke="red" stroke-width="1.5" d={yline(sYData)} />
</svg>
