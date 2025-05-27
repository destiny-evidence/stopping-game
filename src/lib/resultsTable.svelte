<script>
    export let results
</script>

<table class="table-fixed divide-y divide-gray-200 dark:divide-neutral-700">
  <thead>
    <tr>
      <th>Target recall</th>
      <th>Your recall</th>
      <th>Documents screened</th>
      <th>Work saved (%)</th>
      <th>Work saved (abs)</th>
    </tr>

  </thead>
<tbody>
  {#each results as row}
    <tr class="bg-{row.col}-{row.intensity} {row.tc}">
        <td class="text-center">{Math.round(row.target_recall*100)}</td>
        <td class="text-center">{Math.round(row.recall*1000)/10}%</td>
        <td class="text-center">{row.screened}</td>
        <td class="text-center">{Math.round(row.p_work_saved*100)}%</td>
        <td class="text-center">{row.work_saved}</td>
    </tr>
  {/each}
</tbody>
</table>