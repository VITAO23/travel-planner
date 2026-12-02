// @vitest-environment happy-dom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { AppProvider, useApp } from './app-context';
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      status: 401,
      ok: false,
      json: async () => ({ message: 'Entre na conta' }),
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());
it('mantém demonstração explícita, persiste CRUD local e separa contas reais', async () => {
  const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.user).toBeNull();
  act(() => result.current.startDemo());
  expect(result.current.demo).toBe(true);
  expect(result.current.trips).toHaveLength(3);
  let id = '';
  await act(async () => {
    id = await result.current.saveTrip({
      title: 'Nova aventura',
      startDate: '2027-03-01',
      endDate: '2027-03-10',
      budget: 100000,
      currency: 'BRL',
      destinations: ['São Paulo'],
      notes: '',
      cover: 'city',
    });
  });
  expect(result.current.trips).toHaveLength(4);
  expect(localStorage.getItem('travel-planner:demo:v1')).toContain('Nova aventura');
  await act(async () => {
    await result.current.saveItem(id, 'expenses', {
      title: 'Almoço',
      date: '2027-03-02',
      time: '12:00',
      amount: 3500,
      category: 'Alimentação',
      location: '',
      notes: '',
    });
  });
  expect(result.current.trips.find((t) => t.id === id)?.items[0].amount).toBe(3500);
  await act(async () => {
    await result.current.deleteTrip(id);
  });
  expect(result.current.trips).toHaveLength(3);
  await act(async () => {
    await result.current.logout();
  });
  expect(result.current.user).toBeNull();
  expect(result.current.trips).toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(1);
});
