<script lang="ts">
  import { resolve } from '$app/paths';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>TECMap - Bus LETEC en temps réel</title>
  <meta name="description" content="Carte en temps réel des bus LETEC" />
  <meta property="og:description" content="Carte en temps réel des bus LETEC" />
  <link rel="canonical" href="https://tecmap.woomy.be/" />
</svelte:head>

<div class="m-5 text-xl">
  <h1 class="font-poppins text-7xl font-extrabold">TECMap</h1>

  <p class="mt-5">Suivrez en temps réel la position des bus <b>LETEC</b></p>
  <p>Affichez l'itinéraire, les prochains passages à un arrêt, ...</p>
  <p class="italic">Ce projet n'est pas affilié à LETEC et est basé sur les données Open Data</p>

  <a
    href={resolve('/map')}
    class="mt-5 inline-block rounded bg-accent p-4 text-2xl text-on-accent hover:border"
    >Ouvrir la carte →</a
  >

  <h2 class="mt-5 mb-5 text-center text-5xl">Statistiques</h2>
  <section id="stats" class="grid grid-cols-2 gap-10 pt-10 text-3xl md:grid-cols-3">
    <div>
      <p class="font-bold">Arrêts</p>
      <p class="text-text-accent">
        {data.stopsCount ?? 'Inconnu'}
      </p>
    </div>
    <div>
      <p class="font-bold">Véhicules en circulation</p>
      <p class="text-text-accent">
        {data.vehiclesCount ?? 'Inconnu'}
      </p>
    </div>
    <div>
      <p class="font-bold">Lignes</p>
      <p class="text-text-accent">
        {data.routesCount ?? 'Inconnu'}
      </p>
    </div>
  </section>
</div>
