import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalizeIngredient,
  isIngredientOwned,
} from '../src/lib/services/ingredient-match.ts';
import { getExpiryInfo, isExpiringAlert } from '../src/lib/pantry/expiry.ts';
import { generateRecipesInputSchema } from '../src/lib/validators/recipe.ts';
import { createPantryItemSchema } from '../src/lib/validators/pantry.ts';

function isoOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

test('ingredient normalization unifies Arabic, Darja, French, and English', () => {
  assert.equal(canonicalizeIngredient('بطاطا'), 'potato');
  assert.equal(canonicalizeIngredient('Pomme de terre'), 'potato');
  assert.equal(canonicalizeIngredient('Potato'), 'potato');
  assert.equal(canonicalizeIngredient('طمطيشة'), 'tomato');
  assert.equal(canonicalizeIngredient('tomates'), 'tomato');
  assert.equal(canonicalizeIngredient('قرعة'), 'zucchini');
  assert.equal(canonicalizeIngredient('courgette'), 'zucchini');
});

test('isIngredientOwned matches pantry staples cross-language and allows water/salt', () => {
  const owned = new Set([canonicalizeIngredient('بطاطا'), canonicalizeIngredient('eggs')]);
  assert.equal(isIngredientOwned('Pomme de terre', owned), true);
  assert.equal(isIngredientOwned('بيض', owned), true);
  assert.equal(isIngredientOwned('ماء', owned), true);
  assert.equal(isIngredientOwned('salt', owned), true);
  assert.equal(isIngredientOwned('salmon', owned), false);
});

test('expiry helper classifies expired, urgent, soon, fresh, and none accurately', () => {
  assert.equal(getExpiryInfo(null).state, 'none');
  assert.equal(getExpiryInfo(isoOffset(-2)).state, 'expired');
  assert.equal(getExpiryInfo(isoOffset(0)).state, 'urgent');
  assert.equal(getExpiryInfo(isoOffset(3)).state, 'urgent');
  assert.equal(getExpiryInfo(isoOffset(6)).state, 'soon');
  assert.equal(getExpiryInfo(isoOffset(14)).state, 'fresh');
  assert.equal(isExpiringAlert(isoOffset(2)), true);
  assert.equal(isExpiringAlert(isoOffset(20)), false);
});

test('Zod recipe input rejects empty lists and out-of-range servings', () => {
  assert.equal(
    generateRecipesInputSchema.safeParse({ ingredients: [] }).success,
    false
  );
  assert.equal(
    generateRecipesInputSchema.safeParse({ ingredients: ['بطاطا'], servings: 50 }).success,
    false
  );
  assert.equal(
    generateRecipesInputSchema.safeParse({
      ingredients: ['بطاطا', 'بيض'],
      cuisine: 'algerian',
      servings: 4,
      locale: 'ar',
    }).success,
    true
  );
});

test('pantry item validator accepts optional expiry and rejects empty name', () => {
  assert.equal(createPantryItemSchema.safeParse({ name: '' }).success, false);
  assert.equal(
    createPantryItemSchema.safeParse({
      name: 'صدر دجاج',
      category: 'protein',
      quantity: 500,
      unit: 'g',
      expiryDate: isoOffset(3),
    }).success,
    true
  );
  assert.equal(
    createPantryItemSchema.safeParse({
      name: 'بطاطا',
      expiryDate: 'not-a-date',
    }).success,
    false
  );
});
