import { describe, it, expect } from 'vitest';
import { THERAPEUTIC_TONES_CATALOG } from '../data/therapeuticTonesData.ts';
import { runS7venClinicalTestSuite } from './s7ven_clinical_tests.ts';

describe('Suíte Clínica NMT (migrada de s7ven_clinical_tests.ts)', () => {
  it('executa todos os cenários da suíte clínica com 100% de aprovação', () => {
    const results = runS7venClinicalTestSuite();
    expect(results.length).toBeGreaterThanOrEqual(8);

    const failed = results.filter((r) => !r.passed);
    expect(failed).toEqual([]);
  });

  it('mantém exatamente 40 tons terapêuticos com IDs únicos e timbreAlias válido', () => {
    expect(THERAPEUTIC_TONES_CATALOG).toHaveLength(40);
    const ids = THERAPEUTIC_TONES_CATALOG.map((t) => t.id);
    expect(new Set(ids).size).toBe(40);

    for (const tone of THERAPEUTIC_TONES_CATALOG) {
      expect(tone.timbreAlias.trim().length).toBeGreaterThan(0);
    }
  });
});
