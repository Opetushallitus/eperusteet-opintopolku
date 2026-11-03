<template>
  <div class="content">
    <div v-if="solmu">
      <h2 class="otsikko">
        {{ $kaanna(nimi) || $t('nimetön-tekstikappale') }}
      </h2>

      <ep-collapse
        v-if="solmu.naytaPerusteenTeksti && perusteenTekstikappale && $kaanna(perusteenTekstikappale.teksti)"
        tyyppi="perusteteksti"
      >
        <template #header>
          <div class="collapse-header">
            {{ $t('perusteen-teksti') }}
          </div>
        </template>
        <ep-content-viewer
          :value="$kaanna(perusteenTekstikappale.teksti)"
          :kuvat="kuvat"
          :termit="termit"
        />
      </ep-collapse>

      <ep-collapse
        v-if="pohjanTekstit.length > 0"
        tyyppi="pohjateksti"
      >
        <template #header>
          <div class="collapse-header">
            {{ $t('pohjan-teksti') }}
          </div>
        </template>
        <ep-content-viewer
          v-for="(pohjanTeksti, index) in pohjanTekstit"
          :key="'pohja' + index"
          :value="$kaanna(pohjanTeksti.teksti)"
          :kuvat="kuvat"
          :termit="termit"
        />
      </ep-collapse>

      <EpPaikallinenTarkennus
        v-if="$kaanna(solmu.tekstiKappale?.teksti)"
        :noheader="!perusteenTekstikappale"
      >
        <ep-content-viewer
          :value="$kaanna(solmu.tekstiKappale.teksti)"
          :kuvat="kuvat"
          :termit="termit"
        />
      </EpPaikallinenTarkennus>

      <div
        v-for="alaosa in alaosat"
        :key="'alaosa' + alaosa.id"
        class="mt-4"
      >
        <router-link :to="alaosa.route">
          {{ $kaanna(alaosa.nimi) || $t('nimetön-tekstikappale') }}
        </router-link>
      </div>

      <slot name="previous-next-navigation" />
    </div>
    <ep-spinner v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import _ from 'lodash';
import EpCollapse from '@shared/components/EpCollapse/EpCollapse.vue';
import EpContentViewer from '@shared/components/EpContentViewer/EpContentViewer.vue';
import EpPaikallinenTarkennus from '@shared/components/EpPaikallinenTarkennus/EpPaikallinenTarkennus.vue';
import EpSpinner from '@shared/components/EpSpinner/EpSpinner.vue';
import { getCachedOpetussuunnitelmaStore } from '@/stores/OpetussuunnitelmaCacheStore';
import { etsiTpoSolmu, tpoLapset } from '@/utils/tpoSisalto';
import { $kaanna } from '@shared/utils/globals';

const opetussuunnitelmaDataStore = getCachedOpetussuunnitelmaStore();
const route = useRoute();

const taiteenalaId = computed(() => _.toNumber(route.params.taiteenalaId));
const tekstikappaleId = computed(() => _.toNumber(route.params.tekstikappaleId));

const solmu = computed(() => {
  return etsiTpoSolmu(opetussuunnitelmaDataStore.getJulkaistuSisalto('tpo.sisalto'), tekstikappaleId.value);
});

const perusteenTekstikappale = computed(() => solmu.value?.perusteenTekstikappale);

const nimi = computed(() => perusteenTekstikappale.value?.nimi || solmu.value?.tekstiKappale?.nimi);

const pohjanTekstit = computed(() => {
  return _.filter(solmu.value?.alkuperaiset, alkuperainen => !!$kaanna(alkuperainen.teksti));
});

const alaosat = computed(() => {
  return _.map(tpoLapset(solmu.value, 'TEKSTIKAPPALE'), lapsi => ({
    id: lapsi.id,
    nimi: lapsi.perusteenTekstikappale?.nimi || lapsi.tekstiKappale?.nimi,
    route: {
      name: 'opetussuunnitelmatpotekstikappale',
      params: {
        taiteenalaId: _.toString(taiteenalaId.value),
        tekstikappaleId: _.toString(lapsi.id),
      },
    },
  }));
});

const kuvat = computed(() => opetussuunnitelmaDataStore.kuvat);

const termit = computed(() => opetussuunnitelmaDataStore.kaikkiTermit);
</script>

<style scoped lang="scss">
@import '@shared/styles/_variables.scss';

.content {
  padding: 0 $content-padding;
}
</style>
