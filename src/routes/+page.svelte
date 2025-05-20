<script lang="ts">
  import type { PageData } from './$types';
  import type { RunIteration } from '$lib/server/db';
  import LinePlot from '$lib/LinePlot.svelte';
  export let data: PageData;

  type Result = {
    target_recall: number;
    recall: number;
    screened: number;
    work_saved: number;
    p_work_saved: number;
    col: string;
    intensity: number;
    tc: string;
  }

  let run = data.run.map(d => d.y)
  let interval: NodeJS.Timeout
  const recall_targets = [0.95,0.9,0.8]

  function randomChoice(arr: number[]) {
      return arr[Math.floor(arr.length * Math.random())];
  }
  $: lim = 0;
  $: stop = 0;
  let incr = Math.round(run.length/500);
  let speed = 100;
  $: finished = false;
  $: started = false;
  let results: Result[] = [];
  let recallTarget = randomChoice(recall_targets);
  let recall: number;
  let col: string;

  const fetchRun = ()=> {
    fetch('/api/getRun')
    .then((res) => res.json())
    .then((data: RunIteration[]) => {
      run = data.map(d => d.y);
      speed = 10000 / run.length;
      lim = 0;
      stop = 0;
      finished = false;
      started = false;
      incr = 1;
      recallTarget = randomChoice(recall_targets);
    })
  }

  const startInterval = (s: number)=>{
    started = true;
    clearInterval(interval)
    interval = setInterval(()=>{
      if (lim < run.length) {
        lim = Math.min(lim+incr,run.length);
      } else {
        lim = run.length;
        if (stop==0) {
          stop = lim-1;
        }
        clearInterval(interval)
        recall = run[stop] / run[run.length-1]
        finished = true;
        let missed;
        let p_work_saved = (run.length-stop)/run.length
        if (recall<recallTarget) {
          col = 'red'
          missed = Math.min(0.9,Math.max(Math.abs(recallTarget - recall),0.1))
        } else {
          col = 'green'
          missed = Math.min(0.9,Math.max(Math.abs(p_work_saved),0.1))
        }
        let tc;
        if (missed>0.5) {
          tc = 'text-white'
        } else {
          tc = ''
        }
        let r: Result = {
          'target_recall': recallTarget,
          'recall': recall,
          'screened': stop,
          'work_saved': run.length-stop,
          'p_work_saved': p_work_saved,
          'col': col,
          'intensity': Math.round(missed*10)*100,
          'tc': tc
        }
        results = [...results,r]
      }
    }, s)
  }

  const stopScreening = ()=>{
    stop = lim;
    speed = speed / 10;
    incr = Math.round(run.length/50);
    clearInterval(interval);
    startInterval(speed);
  }

</script>

<main>
<div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
<article class="prose">
<h1 >Prioritised screening</h1>
<p class="leading-relaxed">
Prioritised screening can return eligible studies faster than screening at random. However, since we don't know how many studies are eligible before we have screened them all, we don't know when to stop to achieve the proportion of eligible studies we are looking for

<p class="leading-relaxed">Click on the start button, then click on the stop button once you think that <span class="underline decoration-red-600">{Math.round(recallTarget*100)}%</span> of eligible articles have been found.

<p>

{#if finished}
  <button class="btn btn-blue" on:click={fetchRun}>Play again</button>
{:else if started}
  {#if stop==0}
    <button class="btn btn-blue" on:click={stopScreening}>Stop</button>
  {/if}
{:else}
  <button class="btn btn-blue" on:click={() => startInterval(speed) }>Start</button>
{/if}

<div class="grid justify-items-center ...">
  <div>
    <LinePlot alldata={run} lim={lim} stop={stop} />
  </div>
</div>





{#if results.length>0}

<h2 class="text-2xl font-bold">Results</h2>

<div class="flex flex-col">
<table class="table-fixed divide-y divide-gray-200 dark:divide-neutral-700">
  <thead>
    <th>Target recall</th>
    <th>Your recall</th>
    <th>Documents screened</th>
    <th>Work saved (%)</th>
    <th>Work saved (abs)</th>
  </thead>
<tbody>
  {#each results as row}
    <tr class="bg-{row.col}-{row.intensity} {row.tc}">
        <td class="text-center">{Math.round(row.target_recall*100)}
        <td class="text-center">{Math.round(row.recall*1000)/10}%</td>
        <td class="text-center">{row.screened}</td>
        <td class="text-center">{Math.round(row.p_work_saved*100)}%</td>
        <td class="text-center">{row.work_saved}</td>
    </tr>
  {/each}
</tbody>
</table>
</div>
{/if}
</article>
</div>
</main>



<style lang="postcss">

  .btn {
    @apply font-bold py-2 px-4 rounded;
  }
  .btn-blue {
    @apply bg-blue-500 text-white;
  }
  .btn-blue:hover {
    @apply bg-blue-700;
  }
</style>
