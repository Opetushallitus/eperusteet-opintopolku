import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import { globalStubs } from '@shared/utils/__tests__/stubs';
import EpToteutussuunnitelmaKoulutuksenOsa from './EpToteutussuunnitelmaKoulutuksenOsa.vue';

const perusteenOsanTestidata = {
  laajuusMinimi: 0,
  laajuusMaksimi: 30,
  tavoitteet: [],
  tavoiteryhmat: [
    { otsikko: { fi: 'Ensimmäinen ryhmä' }, tavoitteet: [{ fi: 'Ensimmäinen tavoite' }] },
    { otsikko: { fi: 'Toinen ryhmä' }, tavoitteet: [{ fi: 'Toinen tavoite' }] },
  ],
};
let perusteenOsa = { ...perusteenOsanTestidata };

vi.mock('@/stores/OpetussuunnitelmaCacheStore', () => ({
  getCachedOpetussuunnitelmaStore: () => ({
    getJulkaistuPerusteSisalto: () => perusteenOsa,
    getJulkaistuSisaltoList: () => [],
  }),
}));

describe('EpToteutussuunnitelmaKoulutuksenOsa', () => {
  beforeEach(() => {
    perusteenOsa = { ...perusteenOsanTestidata };
  });

  const render = (paikallisetTavoitteet: Array<{ fi: string }> = [], tavoitteetKuvaus?: { fi: string }) => shallowMount(EpToteutussuunnitelmaKoulutuksenOsa, {
    props: {
      sisaltoviite: {
        perusteenOsaId: 1,
        koulutuksenosa: {
          paikallinenTarkennus: {
            tavoitteet: paikallisetTavoitteet,
            tavoitteetKuvaus,
            laajaalaisetosaamiset: [],
            koulutuksenJarjestajat: [],
          },
        },
      },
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
        EpPaikallinenTarkennus: { template: '<div><slot /></div>' },
        'ep-content-viewer': { props: ['value'], template: '<div>{{ value }}</div>' },
      },
    },
  });

  it('displays objective groups and the local description without the student heading', () => {
    const text = render([], { fi: 'Paikallinen tavoitekuvaus' }).text();
    const sections = ['osaamistavoitteet', 'Ensimmäinen ryhmä', 'Ensimmäinen tavoite', 'Toinen ryhmä', 'Toinen tavoite', 'Paikallinen tavoitekuvaus'];
    expect(text.match(/osaamistavoitteet/g)).toHaveLength(1);
    expect(text).not.toContain('opiskelija');
    sections.forEach((section, index) => {
      expect(text.indexOf(section)).toBeGreaterThan(index ? text.indexOf(sections[index - 1]) : -1);
    });
  });

  it('displays groups even when the flat objectives list is empty', () => {
    const text = render().text();
    expect(text).toContain('Ensimmäinen ryhmä');
    expect(text).toContain('Ensimmäinen tavoite');
  });

  it('shows the student heading when the only objectives are a flat local list', () => {
    perusteenOsa.tavoiteryhmat = [];
    const text = render([{ fi: 'Paikallinen tavoite' }]).text();
    expect(text).toContain('opiskelija');
    expect(text).toContain('Paikallinen tavoite');
  });

  it('hides the student heading for an empty list or a local description alone', () => {
    perusteenOsa.tavoiteryhmat = [];
    expect(render().text()).not.toContain('opiskelija');
    const wrapper = render([], { fi: 'Paikallinen tavoitekuvaus' });
    expect(wrapper.text()).toContain('osaamistavoitteet');
    expect(wrapper.text()).not.toContain('opiskelija');
  });
});
