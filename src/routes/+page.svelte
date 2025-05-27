<script lang="ts">
  import type { PageProps } from './$types';
  import type { RunIteration } from '$lib/server/db';
  import LinePlot from '$lib/LinePlot.svelte';
  import ResultsTable from '$lib/resultsTable.svelte';
  let { data }: PageProps = $props();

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

  let run = $derived(data.run.map(d => d.y))
  let interval: NodeJS.Timeout
  const recall_targets = [0.95,0.9,0.8]

  function randomChoice(arr: number[]) {
      return arr[Math.floor(arr.length * Math.random())];
  }
  let lim = $state(0);
  let stop = $state(0);
  let incr = $derived(Math.round(run.length/500));
  let speed = 100;
  let finished: boolean = $state(false);
  let started: boolean = $state(false);
  let results: Result[] = $state([]);
  let recallTarget = $state(randomChoice(recall_targets));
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
      //incr = 1;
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
<!-- <h1 class="text-5xl font-extrabold dark:text-white">Prioritised screening</h1> -->
<h1 class="mb-2" >Prioritised screening</h1>

<p class="leading-relaxed mb-2">
Prioritised screening can return eligible studies faster than screening at random. However, since we don't know how many studies are eligible before we have screened them all, we don't know when to stop to achieve the proportion of eligible studies we are looking for
</p>

<p class="leading-relaxed mb-3">Click on the start button, then click on the stop button once you think that <span class="underline decoration-red-600">{Math.round(recallTarget*100)}%</span> of eligible articles have been found.
</p>

<p></p>

{#if finished}
  <p>
  <button class="btn btn-blue" onclick={fetchRun}>Play again</button>
  </p>
{:else if started}
  {#if stop==0}
    <button class="btn btn-blue" onclick={stopScreening}>Stop</button>
  {/if}
{:else}
  <p>
  <button class="btn btn-blue" onclick={() => startInterval(speed) }>Start</button>
  </p>
{/if}

<div class="grid justify-items-center mb-3 ...">
  <div>
    <LinePlot alldata={run} lim={lim} stop={stop} />
  </div>
</div>




<h2 >Results</h2>

{#if results.length>0}

<div class="flex flex-col">

<ResultsTable results={results} />

</div>
{:else}
<p>You do not have any results yet</p>
{/if}


</article>
</div>
</main>



<style lang="postcss">
  @reference "tailwindcss";

  :global(html) {    background-color: theme(--color-gray-100);  }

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
