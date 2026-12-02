import { z } from 'zod';
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import {
  type User,
  type Trip,
  type TripInput,
  type ItemInput,
  type Kind,
  tripSchema,
  itemSchema,
} from '@travel/shared';
import { request, json, ApiError } from '../lib/api';
import { demoTrips } from './demo';
const DEMO_KEY = 'travel-planner:demo:v1';
type Store = {
  user: User | null;
  trips: Trip[];
  loading: boolean;
  error: string;
  demo: boolean;
  refresh: () => Promise<void>;
  login: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  startDemo: () => void;
  saveTrip: (data: TripInput, id?: string) => Promise<string>;
  deleteTrip: (id: string) => Promise<void>;
  saveItem: (tripId: string, kind: Kind, data: ItemInput, id?: string) => Promise<void>;
  deleteItem: (tripId: string, kind: Kind, id: string) => Promise<void>;
  updateProfile: (name: string) => Promise<void>;
  notice: string;
  notify: (message: string) => void;
};
const Context = createContext<Store | null>(null);
export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [trips, setTrips] = useState<Trip[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [demo, setDemo] = useState(false),
    [notice, setNotice] = useState('');
  const notify = useCallback((message: string) => setNotice(message), []);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(''), 4000);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const refresh = useCallback(async () => {
    if (demo) return;
    setError('');
    try {
      setTrips(await request<Trip[]>('/trips'));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setUser(null);
      setError(e instanceof Error ? e.message : 'Erro ao carregar viagens.');
      throw e;
    }
  }, [demo]);
  useEffect(() => {
    let active = true;
    void request<User>('/auth/me')
      .then(async (u) => {
        if (active) setUser(u);
        const data = await request<Trip[]>('/trips');
        if (active) setTrips(data);
      })
      .catch((e) => {
        if (active && !(e instanceof ApiError && e.status === 401)) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (demo) {
      try {
        localStorage.setItem(DEMO_KEY, JSON.stringify(trips));
      } catch {
        setNotice('Armazenamento local indisponível. Alterações valem apenas nesta sessão.');
      }
    }
  }, [demo, trips]);
  function startDemo() {
    let data = demoTrips();
    try {
      const saved = z
        .array(
          z.object({
            ...tripSchema.shape,
            id: z.string().uuid(),
            destinations: z.array(z.object({ id: z.string(), name: z.string() })).min(1),
            items: z.array(
              z.object({
                ...itemSchema.shape,
                id: z.string(),
                tripId: z.string(),
                kind: z.enum(['activities', 'expenses', 'reservations']),
              }),
            ),
            createdAt: z.string().datetime(),
          }),
        )
        .safeParse(JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'));
      if (saved.success) data = saved.data;
    } catch {
      /* Ignore damaged demo storage. */
    }
    setTrips(data);
    setUser({ id: 'demo', name: 'Viajante', email: 'demo@travel.local' });
    setDemo(true);
    setError('');
  }
  async function login(email: string, password: string, name?: string) {
    const u = await request<User>(name ? '/auth/register' : '/auth/login', {
      method: 'POST',
      body: json({ email, password, ...(name ? { name } : {}) }),
    });
    setDemo(false);
    setUser(u);
    await refresh();
  }
  async function logout() {
    if (!demo) await request('/auth/logout', { method: 'POST' });
    setUser(null);
    setTrips([]);
    setDemo(false);
    setError('');
  }
  async function saveTrip(data: TripInput, id?: string) {
    data = tripSchema.parse(data);
    if (demo) {
      const current = trips.find((t) => t.id === id);
      if (
        current?.items.some(
          (i) =>
            i.kind !== 'expenses' &&
            (i.date < data.startDate || (i.endDate ?? i.date) > data.endDate),
        )
      )
        throw new Error('Ajuste atividades e reservas antes de reduzir o período.');
      if (current && current.currency !== data.currency && current.items.length)
        throw new Error('Não é possível trocar a moeda de uma viagem com registros financeiros.');
      const trip: Trip = {
        ...data,
        id: id ?? crypto.randomUUID(),
        destinations: data.destinations.map((name) => ({ id: crypto.randomUUID(), name })),
        items: current?.items ?? [],
        createdAt: current?.createdAt ?? new Date().toISOString(),
      };
      setTrips((ts) => (id ? ts.map((t) => (t.id === id ? trip : t)) : [...ts, trip]));
      notify(id ? 'Viagem atualizada.' : 'Sua próxima aventura está criada!');
      return trip.id;
    }
    const trip = await request<Trip>(id ? `/trips/${id}` : '/trips', {
      method: id ? 'PUT' : 'POST',
      body: json(data),
    });
    await refresh();
    notify(id ? 'Viagem atualizada.' : 'Sua próxima aventura está criada!');
    return trip.id;
  }
  async function deleteTrip(id: string) {
    if (demo) setTrips((ts) => ts.filter((t) => t.id !== id));
    else {
      await request(`/trips/${id}`, { method: 'DELETE' });
      await refresh();
    }
    notify('Viagem excluída.');
  }
  async function saveItem(tripId: string, kind: Kind, data: ItemInput, id?: string) {
    data = itemSchema.parse(data);
    if (demo) {
      const trip = trips.find((t) => t.id === tripId);
      if (!trip) throw new Error('Viagem não encontrada.');
      if (
        kind !== 'expenses' &&
        (data.date < trip.startDate || (data.endDate ?? data.date) > trip.endDate)
      )
        throw new Error('A data precisa estar dentro do período da viagem.');
      if (kind === 'reservations' && !data.reservationType)
        throw new Error('Selecione o tipo de reserva.');
      const entry = { ...data, id: id ?? crypto.randomUUID(), tripId, kind };
      setTrips((ts) =>
        ts.map((t) =>
          t.id === tripId
            ? {
                ...t,
                items: id ? t.items.map((i) => (i.id === id ? entry : i)) : [...t.items, entry],
              }
            : t,
        ),
      );
    } else {
      await request(`/trips/${tripId}/${kind}${id ? `/${id}` : ''}`, {
        method: id ? 'PUT' : 'POST',
        body: json(data),
      });
      await refresh();
    }
    notify('Registro salvo.');
  }
  async function deleteItem(tripId: string, kind: Kind, id: string) {
    if (demo)
      setTrips((ts) =>
        ts.map((t) => (t.id === tripId ? { ...t, items: t.items.filter((i) => i.id !== id) } : t)),
      );
    else {
      await request(`/trips/${tripId}/${kind}/${id}`, { method: 'DELETE' });
      await refresh();
    }
    notify('Registro excluído.');
  }
  async function updateProfile(name: string) {
    if (demo) setUser((u) => (u ? { ...u, name } : null));
    else setUser(await request<User>('/auth/me', { method: 'PATCH', body: json({ name }) }));
    notify('Perfil atualizado.');
  }
  return (
    <Context.Provider
      value={{
        user,
        trips,
        loading,
        error,
        demo,
        refresh,
        login,
        logout,
        startDemo,
        saveTrip,
        deleteTrip,
        saveItem,
        deleteItem,
        updateProfile,
        notice,
        notify,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error('AppProvider ausente');
  return value;
}
