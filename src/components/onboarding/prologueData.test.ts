import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_OATHS,
  HERO_OATH_GROUPS,
  HERO_OATH_MAX_CUSTOM_LENGTH,
  PROLOGUE_CHAPTERS,
  PROLOGUE_FRIENDS_PETS,
  formatCustomHeroOath,
  formatHeroOathValue,
  getHeroOathByValue,
  isKnownPresetHeroOath,
  isValidHeroOath,
  stripHeroOathDecorations,
} from './prologueData';
import {WARDROBE_CATALOG} from '../../data/wardrobeCatalog';

test('PROLOGUE_CHAPTERS has 8 rich literary chapters and ignition litParagraphs', () => {
  assert.equal(PROLOGUE_CHAPTERS.length, 8);
  PROLOGUE_CHAPTERS.forEach((ch, idx) => {
    assert.equal(ch.chapter, idx + 1);
    assert.ok(ch.title.trim().length >= 5);
    assert.ok(ch.paragraphs.length >= 2, `Chapter ${ch.chapter} should have at least 2 paragraphs`);
    const totalLength = ch.paragraphs.join(' ').length;
    assert.ok(totalLength >= 150, `Chapter ${ch.chapter} should have rich literary copy`);
  });
  assert.ok(PROLOGUE_CHAPTERS[1].quote?.includes('Хранительницей'));
  assert.ok(PROLOGUE_CHAPTERS[2].litParagraphs?.some((p) => p.includes('хвои') && p.includes('мёда')));
  assert.ok(PROLOGUE_CHAPTERS[6].quote?.includes('светлячок-подсказка'));
});

test('HERO_OATHS has 15 grouped oaths covering all required groups', () => {
  assert.equal(HERO_OATHS.length, 15);
  const groupIds = new Set(HERO_OATH_GROUPS.map((g) => g.id));
  const ids = new Set<string>();

  for (const oath of HERO_OATHS) {
    assert.ok(groupIds.has(oath.group));
    assert.ok(!ids.has(oath.id), `Duplicate oath id: ${oath.id}`);
    ids.add(oath.id);

    const formatted = formatHeroOathValue(oath);
    assert.equal(isKnownPresetHeroOath(formatted), true);
    assert.equal(isValidHeroOath(formatted), true);
    assert.equal(getHeroOathByValue(formatted)?.id, oath.id);
    assert.equal(stripHeroOathDecorations(formatted), oath.text);
  }
});

test('formatCustomHeroOath trims, limits to 60 chars, and validates cleanly', () => {
  assert.equal(formatCustomHeroOath('   '), '');
  assert.equal(formatCustomHeroOath('Я люблю читать сказки!'), '⭐ «Я люблю читать сказки!»');
  const veryLong = 'А'.repeat(90);
  const formattedLong = formatCustomHeroOath(veryLong);
  assert.equal(stripHeroOathDecorations(formattedLong).length, HERO_OATH_MAX_CUSTOM_LENGTH);
  assert.equal(isValidHeroOath(formattedLong), true);
  assert.equal(isKnownPresetHeroOath(formattedLong), false);
  assert.equal(isValidHeroOath(''), false);
});

test('PROLOGUE_FRIENDS_PETS references only real pet IDs from wardrobeCatalog', () => {
  const petIds = new Set(WARDROBE_CATALOG.filter((i) => i.category === 'pet').map((i) => i.id));
  assert.equal(PROLOGUE_FRIENDS_PETS.length, 6);
  for (const id of PROLOGUE_FRIENDS_PETS) {
    assert.ok(petIds.has(id), `Invalid petId in prologue friends circle: ${id}`);
  }
});
