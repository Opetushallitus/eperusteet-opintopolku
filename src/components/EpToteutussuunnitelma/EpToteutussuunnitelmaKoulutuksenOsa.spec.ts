import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import { globalStubs } from '@shared/utils/__tests__/stubs';
import EpToteutussuunnitelmaKoulutuksenOsa from './EpToteutussuunnitelmaKoulutuksenOsa.vue';

const perusteenOsa = {
  laajuusMinimi: 0,
  laajuusMaksimi: 30,
  tavoitteet: [{ fi: 'Vanha tavoite' }],
  tavoiteryhmat: [
    { otsikko: { fi: 'Ensimmäinen ryhmä' }, tavoitteet: [{ fi: 'Ensimmäinen tavoite' }] },
    { otsikko: { fi: 'Toinen ryhmä' }, tavoitteet: [{ fi: 'Toinen tavoite' }] },
  ],
};

vi.mock('@/stores/OpetussuunnitelmaCacheStore', () => ({
  getCachedOpetussuunnitelmaStore: () => ({
    getJulkaistuPerusteSisalto: () => perusteenOsa,
    getJulkaistuSisaltoList: () => [],
  }),
}));

describe('EpToteutussuunnitelmaKoulutuksenOsa', () => {
  const render = () => shallowMount(EpToteutussuunnitelmaKoulutuksenOsa, {
    props: {
      sisaltoviite: { perusteenOsaId: 1, koulutuksenosa: {} },
      opetussuunnitelma: { koulutustyyppi: 'koulutustyyppi_32' },
      kuvat: [],
    },
    global: {
      ...globalStubs,
      stubs: {
        ...globalStubs.stubs,
        EpKoulutuksenOsaTavoiteryhmat: false,
        EpHeading: false,
        EpFormGroup: { props: ['label'], template: '<div><span v-if="label">{{ label }}</span><slot name="label" /><slot /></div>' },
      },
    },
  });

  it('displays grouped national objectives alongside existing objectives', () => {
    const wrapper = render();
    const text = wrapper.text();
    const sections = ['osaamistavoitteet', 'opiskelija', 'Vanha tavoite', 'Ensimmäinen ryhmä', 'Ensimmäinen tavoite', 'Toinen ryhmä', 'Toinen tavoite'];
    expect(text.match(/osaamistavoitteet/g)).toHaveLength(1);
    expect(text.match(/opiskelija/g)).toHaveLength(1);
    sections.forEach((section, index) => {
      expect(text.indexOf(section)).toBeGreaterThan(index ? text.indexOf(sections[index - 1]) : -1);
    });
  });

  it('displays groups even when the flat objectives list is empty', () => {
    const saved = perusteenOsa.tavoitteet;
    perusteenOsa.tavoitteet = [];
    try {
      const wrapper = render();
      expect(wrapper.text()).toContain('Ensimmäinen ryhmä');
      expect(wrapper.text()).toContain('Ensimmäinen tavoite');
    }
    finally {
      perusteenOsa.tavoitteet = saved;
    }
  });
});
