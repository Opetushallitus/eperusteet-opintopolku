import _ from 'lodash';

/**
 * Taiteen perusopetuksen opetussuunnitelman taiteenalarakenteen (tpo.sisalto) solmu. Solmulla on tyypin mukainen
 * sisältö (taiteenala, vaihe, opintokokonaisuus tai tekstikappale) ja lapset perusteen järjestyksessä.
 */
export interface TpoSolmu {
  id: number;
  tyyppi: 'JUURI' | 'TAITEENALA' | 'TAITEENALAN_VAIHE' | 'TEKSTIKAPPALE' | 'TAITEEN_OPINTOKOKONAISUUS';
  lapset?: TpoSolmu[];
  [key: string]: any;
}

export function etsiTpoSolmu(juuri: TpoSolmu | null | undefined, id: number): TpoSolmu | null {
  if (!juuri) {
    return null;
  }
  if (juuri.id === id) {
    return juuri;
  }
  for (const lapsi of juuri.lapset || []) {
    const loytynyt = etsiTpoSolmu(lapsi, id);
    if (loytynyt) {
      return loytynyt;
    }
  }
  return null;
}

export function tpoLapset(solmu: TpoSolmu | null | undefined, tyyppi: TpoSolmu['tyyppi']): TpoSolmu[] {
  return _.filter(solmu?.lapset, { tyyppi });
}
