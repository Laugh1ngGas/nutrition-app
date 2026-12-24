import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { api, assertLocal, foodId, newUser, removeUser, TestUser } from './helpers';

let u: TestUser;
let itemId: string;
beforeAll(async () => {
  assertLocal();
  u = await newUser();
  const tomato = await foodId('Tomatoes', u.access);
  itemId = (await api('POST', '/fridge', { food_id: tomato, quantity: 3, unit: 'piece', expiry_date: '2030-01-01' }, u.access)).body.data.id;
});
afterAll(async () => { await removeUser(u); });

const item = async () =>
  (await api('GET', '/fridge', undefined, u.access)).body.data.find((i: { id: string }) => i.id === itemId);

describe('PATCH /fridge/:id (editing a fridge item)', () => {
  it('changes quantity, unit and expiry date', async () => {
    const r = await api('PATCH', `/fridge/${itemId}`, { quantity: 500, unit: 'g', expiry_date: '2031-06-15' }, u.access);
    expect(r.status).toBe(200);
    const i = await item();
    expect(Number(i.quantity)).toBe(500);
    expect(i.unit).toBe('g');
    expect(i.expiry_date.slice(0, 10)).toBe('2031-06-15');
  });

  it('null clears quantity and expiry date; fields left out stay', async () => {
    expect((await api('PATCH', `/fridge/${itemId}`, { quantity: null, expiry_date: null }, u.access)).status).toBe(200);
    const i = await item();
    expect(i.quantity).toBeNull();
    expect(i.expiry_date).toBeNull();
    expect(i.unit).toBe('g');
  });

  it('rejects bad input with 422 and changes nothing', async () => {
    for (const body of [{ unit: 'bucket' }, { quantity: -1 }, { quantity: 99999999999 }, { expiry_date: 'soon' }, { unit: null }, {}]) {
      expect((await api('PATCH', `/fridge/${itemId}`, body, u.access)).status, JSON.stringify(body)).toBe(422);
    }
    expect((await api('PATCH', '/fridge/not-a-uuid', { quantity: 1 }, u.access)).status).toBe(422);
    expect((await item()).unit).toBe('g');
  });
});
