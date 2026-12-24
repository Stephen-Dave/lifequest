import { describe, expect, it } from 'vitest';
import { Category } from '../src/modules/finance/models.js';
import { useSignedInPeople } from './helpers.js';

const people = useSignedInPeople('finance');
const url = '/api/finance';

const get = async (path, person = people.one) =>
  (await person.get(`${url}/${path}`).expect(200)).body;
const post = (path, body) => people.one.post(`${url}/${path}`).send(body);
const add = async (path, body) => (await post(path, body).expect(201)).body;
const category = async (name, person) =>
  (await get('categories', person)).find((entry) => entry.name === name).id;

const spend = async (amount, date, name = 'Food') =>
  add('transactions', { type: 'expense', amount, date, categoryId: await category(name) });
const earn = async (amount, date) =>
  add('transactions', { type: 'income', amount, date, categoryId: await category('Salary') });
const addGoal = (values) => add('savings-goals', { name: 'Laptop', target: 8000000, ...values });
const saving = (goal, amount, date = '2027-03-10') => ({
  type: 'saving',
  amount,
  date,
  savingsGoalId: goal.id,
});
const errorFields = (res) => Object.keys(res.body.error.fields ?? {});

/*
 * Worked by hand, in shillings. The starting balance is 10,000.00.
 *
 *   February  income 50,000.00   food 4,000.25                       saved 5,000.00
 *   March     income 52,500.50   food 3,100.10 + 899.95 = 4,000.05   saved 2,000.00
 *                                transport 1,200.00                  took out 500.00
 *
 *   Balance = 10,000.00 + 102,500.50 − 9,200.30 − 6,500.00 = 96,800.20
 */
async function addWorkedExample() {
  await people.one.patch('/api/me').send({ startingBalance: 1000000 }).expect(200);
  const goal = await addGoal();
  await earn(5000000, '2027-02-01');
  await spend(400025, '2027-02-28');
  await add('transactions', saving(goal, 500000, '2027-02-15'));
  await earn(5250050, '2027-03-01');
  await spend(310010, '2027-03-01');
  await spend(89995, '2027-03-31');
  await spend(120000, '2027-03-15', 'Transport');
  await add('transactions', saving(goal, 200000));
  await add('transactions', saving(goal, -50000, '2027-03-20'));
  return goal;
}

describe('the worked example', () => {
  it('gives the balance and the month exactly', async () => {
    await addWorkedExample();
    expect(await get('summary?month=2027-03')).toMatchObject({
      startingBalance: 1000000,
      balance: 9680020,
      income: 5250050,
      expenses: 520005,
      saved: 150000,
      spending: [
        { name: 'Food', amount: 400005 },
        { name: 'Transport', amount: 120000 },
      ],
    });
  });

  it('gives the trend, with empty months as zero', async () => {
    await addWorkedExample();
    expect(await get('trends?from=2026-12&to=2027-03')).toEqual([
      { month: '2026-12', income: 0, expenses: 0 },
      { month: '2027-01', income: 0, expenses: 0 },
      { month: '2027-02', income: 5000000, expenses: 400025 },
      { month: '2027-03', income: 5250050, expenses: 520005 },
    ]);
  });

  it('gives savings progress', async () => {
    await addWorkedExample();
    // 6,500 of 80,000 is 8.125%.
    expect(await get('savings-goals')).toMatchObject([{ saved: 650000, progress: 8 }]);
  });

  it('gives what is left of each budget, including when it is overspent', async () => {
    await addWorkedExample();
    const [food, transport] = [await category('Food'), await category('Transport')];
    const put = (id, limit) =>
      people.one.put(`${url}/budgets/2027-03/${id}`).send({ limit }).expect(204);
    await put(food, 100);
    await put(food, 600000);
    await put(transport, 100000);
    expect(await get('budgets?month=2027-03')).toEqual([
      { categoryId: food, name: 'Food', limit: 600000, spent: 400005, remaining: 199995 },
      { categoryId: transport, name: 'Transport', limit: 100000, spent: 120000, remaining: -20000 },
    ]);
    expect(await get('budgets?month=2027-02')).toEqual([]);
    await people.one.delete(`${url}/budgets/2027-03/${food}`).expect(204);
    expect(await get('budgets?month=2027-03')).toHaveLength(1);
  });

  it('appears on the dashboard', async () => {
    await addWorkedExample();
    const { body } = await people.one.get('/api/dashboard?date=2027-03-03').expect(200);
    expect(body.finance).toMatchObject({ balance: 9680020, income: 5250050, expenses: 520005 });
  });
});

describe('transactions', () => {
  it('follows corrections, a change of type, and deletion', async () => {
    const wrong = await spend(50000, '2027-03-01');
    const path = `${url}/transactions/${wrong.id}`;
    const balance = async () => (await get('summary?month=2027-03')).balance;
    expect(await balance()).toBe(-50000);

    const values = { amount: 45050, date: '2027-03-01', description: 'Fixed' };
    const food = { ...values, type: 'expense', categoryId: await category('Food') };
    await people.one.patch(path).send(food).expect(200);
    expect(await balance()).toBe(-45050);

    const pay = { ...values, type: 'income', categoryId: await category('Salary') };
    await people.one.patch(path).send(pay).expect(200);
    expect(await balance()).toBe(45050);

    await people.one.delete(path).expect(204);
    expect(await balance()).toBe(0);
  });

  it('filters by date, type and category, newest first', async () => {
    await addWorkedExample();
    const march = await get('transactions?from=2027-03-01&to=2027-03-31');
    expect(march.map((entry) => entry.date)).toEqual([
      '2027-03-31',
      '2027-03-20',
      '2027-03-15',
      '2027-03-10',
      '2027-03-01',
      '2027-03-01',
    ]);
    expect(await get('transactions?type=saving')).toHaveLength(3);
    expect(await get(`transactions?categoryId=${await category('Food')}`)).toHaveLength(3);
  });

  it.each([
    ['amount', { amount: 0 }],
    ['amount', { amount: -100 }],
    ['amount', { amount: 10.5 }],
    ['amount', { amount: null }],
    ['date', { date: '2027-02-30' }],
    ['categoryId', { categoryId: '' }],
  ])('rejects a bad %s: %o', async (field, values) => {
    const good = { type: 'expense', amount: 100, date: '2027-03-01' };
    const body = { ...good, categoryId: await category('Food'), ...values };
    expect(errorFields(await post('transactions', body).expect(400))).toEqual([field]);
  });

  it('needs a category of the same type', async () => {
    const body = { type: 'expense', amount: 100, date: '2027-03-01' };
    const res = await post('transactions', { ...body, categoryId: await category('Salary') });
    expect(res.status).toBe(400);
    expect(errorFields(res)).toEqual(['categoryId']);
  });

  it('has nowhere to put account or card details', async () => {
    const body = { type: 'expense', amount: 100, date: '2027-03-01', cardNumber: '0000' };
    await post('transactions', { ...body, categoryId: await category('Food') }).expect(400);
  });
});

describe('savings', () => {
  it('never lets a goal hold less than nothing', async () => {
    const goal = await addGoal();
    const other = await addGoal({ name: 'Trip' });
    const deposit = await add('transactions', saving(goal, 1000));
    expect(errorFields(await post('transactions', saving(goal, -1001)).expect(400))).toEqual([
      'amount',
    ]);
    await add('transactions', saving(goal, -600));

    const path = `${url}/transactions/${deposit.id}`;
    await people.one.patch(path).send(saving(goal, 599)).expect(400);
    await people.one.patch(path).send(saving(other, 1000)).expect(400);
    await people.one.delete(path).expect(400);
    await people.one.patch(path).send(saving(goal, 600)).expect(200);
    expect((await get('savings-goals'))[0].saved).toBe(0);
  });

  it('keeps the money set aside when a goal is archived', async () => {
    const goal = await addGoal();
    await add('transactions', saving(goal, 1000));
    await people.one.patch(`${url}/savings-goals/${goal.id}`).send({ archived: true }).expect(200);
    expect(await get('savings-goals')).toMatchObject([{ archived: true, saved: 1000 }]);
    expect((await get('summary?month=2027-03')).balance).toBe(-1000);
  });
});

describe('categories', () => {
  it('starts with one set, even when asked twice at once', async () => {
    await Promise.all([get('categories'), get('categories')]);
    const names = (await get('categories')).map((entry) => `${entry.type} ${entry.name}`);
    expect(names).toHaveLength(14);
    expect(new Set(names).size).toBe(14);
  });

  it('gives stocks and shares once to someone who already had categories', async () => {
    await get('categories');
    const id = await category('Stocks and shares');
    await Category.updateMany({}, { $unset: { starter: 1 } });
    await Category.deleteOne({ _id: id });
    const names = async () => (await get('categories')).map((entry) => entry.name);
    expect(await names()).toContain('Stocks and shares');

    const path = `${url}/categories/${await category('Stocks and shares')}`;
    await people.one.patch(path).send({ name: 'Investments' }).expect(200);
    expect(await names()).not.toContain('Stocks and shares');
    expect(await names()).toHaveLength(14);
  });

  it('refuses a repeated name, and keeps history when archived', async () => {
    await spend(1000, '2027-03-01');
    const res = await post('categories', { name: 'food', type: 'expense' }).expect(400);
    expect(errorFields(res)).toEqual(['name']);
    const id = await category('Food');
    await people.one.patch(`${url}/categories/${id}`).send({ archived: true }).expect(200);
    expect((await get('summary?month=2027-03')).spending).toMatchObject([
      { name: 'Food', amount: 1000 },
    ]);
  });
});

describe('privacy', () => {
  it('hides everything from other people', async () => {
    const goal = await addWorkedExample();
    const [entry] = await get('transactions');
    const food = await category('Food');
    const other = people.two;
    expect(await get('transactions', other)).toEqual([]);
    expect(await get('savings-goals', other)).toEqual([]);
    expect(await get('summary?month=2027-03', other)).toMatchObject({ balance: 0, spending: [] });
    expect((await get('trends?from=2027-03&to=2027-03', other))[0].income).toBe(0);

    const theirs = { type: 'expense', amount: 5, date: '2027-03-01', categoryId: food };
    await other.post(`${url}/transactions`).send(theirs).expect(400);
    await other.post(`${url}/transactions`).send(saving(goal, 5)).expect(400);
    await other.patch(`${url}/transactions/${entry.id}`).send(theirs).expect(404);
    await other.delete(`${url}/transactions/${entry.id}`).expect(404);
    await other.patch(`${url}/categories/${food}`).send({ name: 'Mine' }).expect(404);
    await other.patch(`${url}/savings-goals/${goal.id}`).send({ name: 'Mine' }).expect(404);
    await other.put(`${url}/budgets/2027-03/${food}`).send({ limit: 5 }).expect(400);
  });

  it('needs sign-in', async () => {
    await people.one.post('/api/auth/logout').expect(204);
    await people.one.get(`${url}/transactions`).expect(401);
  });
});

it.each(['2027-13', '2027-3', 'x'])('rejects the month %s', async (month) => {
  await people.one.get(`${url}/summary?month=${month}`).expect(400);
  await people.one.get(`${url}/trends?from=2027-01&to=${month}`).expect(400);
  await people.one.delete(`${url}/budgets/${month}/${'a'.repeat(24)}`).expect(400);
});
