import { describe, it, expect } from 'vitest';
import { GLOSSARY } from '@/content/glossary';
import { GlossaryEntrySchema } from '@/content/schema';

describe('GLOSSARY content', () => {
  it('has exactly 19 entries', () => {
    expect(GLOSSARY).toHaveLength(19);
  });

  it('every entry passes the schema', () => {
    for (const entry of GLOSSARY) {
      expect(() => GlossaryEntrySchema.parse(entry)).not.toThrow();
    }
  });

  it('ids are unique', () => {
    const ids = GLOSSARY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('splits as 16 finance + 3 aleph', () => {
    const finance = GLOSSARY.filter((e) => e.category === 'finance').length;
    const aleph = GLOSSARY.filter((e) => e.category === 'aleph').length;
    expect(finance).toBe(16);
    expect(aleph).toBe(3);
  });
});
