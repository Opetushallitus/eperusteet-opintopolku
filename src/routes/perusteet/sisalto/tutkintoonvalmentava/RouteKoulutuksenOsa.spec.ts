import { shallowMount } from '@vue/test-utils';
import { vi } from 'vitest';
import { globalStubs } from '@shared/utils/__tests__/stubs';
import RouteKoulutuksenOsa from './RouteKoulutuksenOsa.vue';

const perusteenOsanTestidata = {
  nimi: { fi: 'Koulutuksen osa' },
  tavoitteet: [] as Array<{ fi: string }>,
  tavoiteryhmat: [
    { otsikko: { fi: 'Ensimmäinen ryhmä' }, tavoitteet: [{ fi: 'Ensimmäinen tavoite' }] },
    { otsikko: { fi: 'Toinen ryhmä' }, tavoitteet: [{ fi: 'Toinen tavoite' }] },
  ],
};
let perusteenOsa = { ...perusteenOsanTestidata };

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
  beforeEach(() => {
    perusteenOsa = { ...perusteenOsanTestidata };
  });

  const render = () => shallowMount(RouteKoulutuksenOsa, {
    global: {
      ...globalStubs,
      stubs: { ...globalStubs.stubs, EpKoulutuksenOsaTavoiteryhmat: false, EpHeading: false },
    },
  });

  it('places objective groups below the objectives heading without the student heading', () => {
    const text = render().text();
    const sections = ['osaamistavoitteet', 'Ensimmäinen ryhmä', 'Ensimmäinen tavoite', 'Toinen ryhmä', 'Toinen tavoite'];
    expect(text.match(/osaamistavoitteet/g)).toHaveLength(1);
    expect(text).not.toContain('opiskelija');
    sections.forEach((section, index) => {
      expect(text.indexOf(section)).toBeGreaterThan(index ? text.indexOf(sections[index - 1]) : -1);
    });
  });

  it('shows the student heading when there are no objective groups', () => {
    perusteenOsa.tavoitteet = [{ fi: 'Tavallinen tavoite' }];
    perusteenOsa.tavoiteryhmat = [];
    const wrapper = render();
    expect(wrapper.get('h3 + h4').text()).toBe('opiskelija');
    expect(wrapper.text()).toContain('Tavallinen tavoite');
  });

  it('hides the student heading when there are no objectives', () => {
    perusteenOsa.tavoiteryhmat = [];
    expect(render().text()).not.toContain('opiskelija');
  });
});
