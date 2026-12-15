import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import { globalStubs } from '@shared/utils/__tests__/stubs';
import RouteKoulutuksenOsa from './RouteKoulutuksenOsa.vue';

const perusteenOsa = {
  nimi: { fi: 'Koulutuksen osa' },
  tavoitteet: [{ fi: 'Vanha tavoite' }],
  tavoiteryhmat: [
    { otsikko: { fi: 'Ensimmäinen ryhmä' }, tavoitteet: [{ fi: 'Ensimmäinen tavoite' }] },
    { otsikko: { fi: 'Toinen ryhmä' }, tavoitteet: [{ fi: 'Toinen tavoite' }] },
  ],
};

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { koulutuksenosaId: '1' } }),
}));

vi.mock('@/stores/PerusteCacheStore', () => ({
  getCachedPerusteStore: () => ({ peruste: { koulutustyyppi: 'koulutustyyppi_32' }, kuvat: [] }),
}));

vi.mock('@/stores/PerusteenOsaStore', () => ({
  createPerusteOsaStore: () => ({ perusteenOsa }),
}));

describe('RouteKoulutuksenOsa', () => {
  it('places objective group subtitles below the shared headings', () => {
    const wrapper = shallowMount(RouteKoulutuksenOsa, {
      global: {
        ...globalStubs,
        stubs: { ...globalStubs.stubs, EpKoulutuksenOsaTavoiteryhmat: false, EpHeading: false },
      },
    });
    const text = wrapper.text();
    const sections = ['osaamistavoitteet', 'opiskelija', 'Vanha tavoite', 'Ensimmäinen ryhmä', 'Ensimmäinen tavoite', 'Toinen ryhmä', 'Toinen tavoite'];
    expect(text.match(/osaamistavoitteet/g)).toHaveLength(1);
    expect(text.match(/opiskelija/g)).toHaveLength(1);
    sections.forEach((section, index) => {
      expect(text.indexOf(section)).toBeGreaterThan(index ? text.indexOf(sections[index - 1]) : -1);
    });
  });
});
