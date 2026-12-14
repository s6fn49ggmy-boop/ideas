import {
  HANDLE_RE,
  draftToRow,
  emptyDraft,
  formatCount,
  handleError,
  nameLines,
  normalizeHandle,
  parseInterests,
  profileTags,
  suggestHandle,
  validateDraft,
} from './logic';

describe('handles', () => {
  it('normalises what people type', () => {
    expect(normalizeHandle('  @Tobe Studio ')).toBe('tobe.studio');
    expect(normalizeHandle('Zara!!_x')).toBe('zara_x');
    expect(normalizeHandle('a'.repeat(40))).toHaveLength(24);
  });

  it('only passes handles the database accepts', () => {
    const ok = ['tobe.studio', 'dee_runs', 'abc', 'mara.wav2'];
    for (const h of ok) {
      expect(handleError(h)).toBeNull();
      expect(HANDLE_RE.test(h)).toBe(true);
    }
  });

  it('rejects bad handles with a reason', () => {
    expect(handleError('ab')).toMatch(/3/);
    expect(handleError('Tobe')).toMatch(/letters/);
    expect(handleError('.tobe')).toMatch(/start or end/);
    expect(handleError('tobe..x')).toMatch(/in a row/);
  });

  it('suggests a handle from a name', () => {
    expect(suggestHandle('Tobe Adeyemi')).toBe('tobe.adeyemi');
    expect(suggestHandle('Zoë  Brontë')).toBe('zoe.bronte');
    expect(suggestHandle('Al')).toBe('');
  });
});

describe('interests', () => {
  it('cleans, dedupes and caps tags', () => {
    expect(parseInterests('Streetwear, #coaching,  film making ,streetwear')).toEqual([
      'streetwear',
      'coaching',
      'filmmaking',
    ]);
    expect(parseInterests(Array.from({ length: 12 }, (_, i) => `t${i}`))).toHaveLength(8);
  });
});

describe('profile display', () => {
  it('builds @tag pills from type, uni, city and interests', () => {
    expect(
      profileTags({ type: 'business', uni: "King's", city: 'Hemel Hempstead', interests: ['streetwear', 'business'] }),
    ).toEqual(['business', 'kings', 'hemelhempstead', 'streetwear']);
  });

  it('formats counts like the prototype', () => {
    expect(formatCount(214)).toBe('214');
    expect(formatCount(1890)).toBe('1.8K');
    expect(formatCount(1900)).toBe('1.9K');
    expect(formatCount(2000)).toBe('2K');
    expect(formatCount(12_400)).toBe('12K');
    expect(formatCount(2_340_000)).toBe('2.3M');
  });

  it('splits a name over two lines', () => {
    expect(nameLines('Tobe Adeyemi')).toEqual(['Tobe', 'Adeyemi']);
    expect(nameLines('Mara de la Cruz')).toEqual(['Mara', 'de la Cruz']);
    expect(nameLines('You')).toEqual(['You']);
  });
});

describe('profile draft', () => {
  const good = {
    ...emptyDraft,
    display_name: 'Ada Obi',
    handle: 'ada.builds',
    type: 'business' as const,
    city: 'London',
  };

  it('needs name, handle, type and city', () => {
    expect(Object.keys(validateDraft(emptyDraft)).sort()).toEqual(['city', 'display_name', 'handle', 'type']);
    expect(validateDraft(good)).toEqual({});
  });

  it('enforces length limits', () => {
    expect(validateDraft({ ...good, bio: 'x'.repeat(281) }).bio).toBeDefined();
    expect(validateDraft({ ...good, bio: 'x'.repeat(280) }).bio).toBeUndefined();
  });

  it('sends blanks as null and tidies text', () => {
    const row = draftToRow({ ...good, display_name: '  Ada   Obi ', uni: '  ', bio: ' Hi ' });
    expect(row.display_name).toBe('Ada Obi');
    expect(row.uni).toBeNull();
    expect(row.bio).toBe('Hi');
  });

  it('never sends trust fields', () => {
    const row = draftToRow(good) as Record<string, unknown>;
    for (const k of ['is_minor', 'verified_person', 'linked_accounts', 'proven_results', 'imp_plus', 'id']) {
      expect(row).not.toHaveProperty(k);
    }
  });
});
