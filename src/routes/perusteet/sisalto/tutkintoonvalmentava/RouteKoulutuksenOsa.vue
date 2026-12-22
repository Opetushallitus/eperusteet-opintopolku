<template>
  <div class="content">
    <template v-if="perusteenOsa">
      <h2 class="mb-4">
        <span v-if="numerointi">{{ numerointi }}</span>
        {{ $kaanna(nimi) }}
      </h2>
      <div class="flex flex-wrap">
        <div
          class="w-full lg:w-1/2 md:w-full"
        >
          <ep-form-content
            name="koulutuksen-osan-nimi"
            header-type="h4"
          >
            <span>{{ $kaanna(nimi) }}</span>
          </ep-form-content>
        </div>
        <div
          class="w-full lg:w-1/2 md:w-full"
        >
          <ep-form-content
            name="laajuus"
            header-type="h4"
          >
            <span>{{ perusteenOsa.laajuusMinimi }} - {{ perusteenOsa.laajuusMaksimi }} {{ $t(koulutuksenOsaLaajuusYksikko(koulutustyyppi)) }}</span>
          </ep-form-content>
        </div>
      </div>
      <ep-form-content
        v-if="osanKoulutustyyppi && osanKoulutustyyppi !== 'telma'"
        name="koulutustyyppi"
        header-type="h4"
      >
        <span>{{ $t(osanKoulutustyyppi) }}</span>
      </ep-form-content>
      <div
        v-if="perusteenOsa.kuvaus"
        class="flex flex-wrap"
      >
        <div class="w-full">
          <h4>{{ $t('kuvaus') }}</h4>
          <ep-content-viewer
            name="kuvaus"
            :value="$kaanna(perusteenOsa.kuvaus)"
            :kuvat="kuvat"
          />
        </div>
      </div>
      <template v-if="perusteenOsa.tavoitteet.length > 0 || perusteenOsa.tavoiteryhmat?.length > 0">
        <hr>
        <div class="flex flex-wrap">
          <div class="w-full">
            <h3 class="mt-3 mb-4">
              {{ $t(koulutuksenOsaTavoitteetOtsikko(koulutustyyppi)) }}
            </h3>
            <h4 v-if="perusteenOsa.tavoitteet.length > 0 && !perusteenOsa.tavoiteryhmat?.length">
              {{ $t('opiskelija') }}
            </h4>
            <ul v-if="perusteenOsa.tavoitteet.length > 0">
              <li
                v-for="tavoite in perusteenOsa.tavoitteet"
                :key="tavoite._id"
              >
                {{ $kaanna(tavoite) }}
              </li>
            </ul>
            <EpKoulutuksenOsaTavoiteryhmat
              :tavoiteryhmat="perusteenOsa.tavoiteryhmat"
              :otsikko-taso="5"
            />
          </div>
        </div>
      </template>
      <template v-if="perusteenOsa.laajaAlaisenOsaamisenKuvaus && (koulutustyyppi !== Koulutustyyppi.telmavalmentava || hasHtmlContent($kaanna(perusteenOsa.laajaAlaisenOsaamisenKuvaus, false, false)))">
        <hr>
        <div class="flex flex-wrap">
          <div class="w-full">
            <h3 class="mt-3 mb-4">
              {{ $t('laaja-alainen-osaaminen') }}
            </h3>
            <ep-content-viewer
              :value="$kaanna(perusteenOsa.laajaAlaisenOsaamisenKuvaus)"
              :kuvat="kuvat"
            />
          </div>
        </div>
      </template>
      <template v-if="perusteenOsa.keskeinenSisalto">
        <hr>
        <div class="flex flex-wrap">
          <div class="w-full">
            <h3 class="mt-3 mb-4">
              {{ $t('keskeinen-sisalto') }}
            </h3>
            <ep-content-viewer
              :value="$kaanna(perusteenOsa.keskeinenSisalto)"
              :kuvat="kuvat"
            />
          </div>
        </div>
      </template>
      <template v-if="perusteenOsa.arvioinninKuvaus">
        <hr>
        <div class="flex flex-wrap">
          <div class="w-full">
            <h3 class="mt-3 mb-4">
              {{ $t('arviointi') }}
            </h3>
            <ep-content-viewer
              :value="$kaanna(perusteenOsa.arvioinninKuvaus)"
              :kuvat="kuvat"
            />
          </div>
        </div>
      </template>

      <EpOpasKiinnitysLinkki :koodi-uri="koulutuksenosaKoodiUri" />

      <slot name="previous-next-navigation" />
    </template>
    <ep-spinner v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createPerusteOsaStore } from '@/stores/PerusteenOsaStore';
import EpContentViewer from '@shared/components/EpContentViewer/EpContentViewer.vue';
import EpFormContent from '@shared/components/forms/EpFormContent.vue';
import EpSpinner from '@shared/components/EpSpinner/EpSpinner.vue';
import EpOpasKiinnitysLinkki from '@shared/components/EpOpasKiinnitysLinkki/EpOpasKiinnitysLinkki.vue';
import _ from 'lodash';
import { $kaanna, $t } from '@shared/utils/globals';
import { koulutuksenOsaLaajuusYksikko, koulutuksenOsaTavoitteetOtsikko } from '@shared/utils/perusteet';
import { useRoute } from 'vue-router';
import { getCachedPerusteStore } from '@/stores/PerusteCacheStore';
import type { KoulutuksenOsaDto } from '@shared/api/eperusteet';
import { Koulutustyyppi } from '@shared/tyypit';
import { hasHtmlContent } from '@shared/utils/helpers';
import EpKoulutuksenOsaTavoiteryhmat from '@shared/components/EpKoulutuksenosa/EpKoulutuksenOsaTavoiteryhmat.vue';

const route = useRoute();

const perusteDataStore = getCachedPerusteStore();
const perusteenOsaStore = createPerusteOsaStore(perusteDataStore, route.params.koulutuksenosaId);

const perusteenOsa = computed(() => {
  return perusteenOsaStore.perusteenOsa;
});

const current = computed(() => {
  return perusteDataStore.current || null;
});

const kuvat = computed(() => {
  return perusteDataStore.kuvat;
});

const koulutuksenosaKoodiUri = computed(() => {
  return (perusteenOsa.value as any)?.nimiKoodi?.uri;
});

const nimi = computed(() => {
  return _.get(perusteenOsa.value, 'nimiKoodi') ? _.get(perusteenOsa.value, 'nimiKoodi.nimi') : _.get(perusteenOsa.value, 'nimi');
});

const numerointi = computed(() => {
  return current.value?.meta?.numerointi;
});
const koulutustyyppi = computed(() => perusteDataStore.peruste?.koulutustyyppi);
const osanKoulutustyyppi = computed(() => _.toLower((perusteenOsa.value as KoulutuksenOsaDto | null)?.koulutusOsanKoulutustyyppi));

</script>

<style scoped lang="scss">
@import '@shared/styles/_variables.scss';
@import '@shared/styles/_mixins.scss';

.content {
  padding: 0 $content-padding;
}
</style>
