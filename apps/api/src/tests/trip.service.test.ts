import { beforeEach, describe, it, expect, vi } from 'vitest';
import type { TripInput, ItemInput } from '@travel/shared';
vi.mock('../repositories/trip.repository.js', () => ({
  tripRepository: {
    find: vi.fn(),
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    createItem: vi.fn(),
    updateItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));
import { tripRepository as repo } from '../repositories/trip.repository.js';
import { tripService } from '../services/trip.service.js';
const input: TripInput = {
  title: 'Minha viagem',
  startDate: '2027-01-10',
  endDate: '2027-01-20',
  budget: 100000,
  currency: 'BRL',
  destinations: ['Roma'],
  cover: 'coast',
  notes: '',
};
const trip = {
  ...input,
  id: 'trip',
  userId: 'owner',
  destinations: [],
  createdAt: new Date(),
  items: [],
};
const item: ItemInput = {
  title: 'Museu',
  date: '2027-01-11',
  time: '10:00',
  amount: 1000,
  category: 'Passeios',
  location: 'Roma',
  notes: '',
};
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(repo.find).mockResolvedValue(trip);
});
describe('Autorização e regras de viagem', () => {
  it('usa o proprietário no filtro e oculta recursos de terceiros', async () => {
    vi.mocked(repo.find).mockResolvedValue(null);
    await expect(tripService.get('other', 'trip')).rejects.toMatchObject({ status: 404 });
    expect(repo.find).toHaveBeenCalledWith('other', 'trip');
  });
  it('não grava registros em uma viagem inacessível', async () => {
    vi.mocked(repo.find).mockResolvedValue(null);
    await expect(tripService.saveItem('other', 'trip', 'expenses', item)).rejects.toMatchObject({
      status: 404,
    });
    expect(repo.createItem).not.toHaveBeenCalled();
  });
  it('rejeita atividades fora do período mas permite pagamento antecipado', async () => {
    await expect(
      tripService.saveItem('owner', 'trip', 'activities', { ...item, date: '2026-12-01' }),
    ).rejects.toMatchObject({ status: 422 });
    await tripService.saveItem('owner', 'trip', 'expenses', { ...item, date: '2026-12-01' });
    expect(repo.createItem).toHaveBeenCalledOnce();
  });
  it('exige tipo de reserva', async () => {
    await expect(tripService.saveItem('owner', 'trip', 'reservations', item)).rejects.toMatchObject(
      { status: 422 },
    );
  });
  it('impede encolher viagem com atividades fora do novo período', async () => {
    vi.mocked(repo.find).mockResolvedValue({
      ...trip,
      items: [
        {
          ...item,
          id: 'activity',
          tripId: 'trip',
          kind: 'activities',
          date: '2027-01-19',
          endDate: null,
          reservationType: null,
        },
      ],
    });
    await expect(
      tripService.update('owner', 'trip', { ...input, endDate: '2027-01-15' }),
    ).rejects.toMatchObject({ status: 422 });
    expect(repo.update).not.toHaveBeenCalled();
  });
  it('impede troca de moeda com despesas existentes', async () => {
    vi.mocked(repo.find).mockResolvedValue({
      ...trip,
      items: [
        {
          ...item,
          id: 'expense',
          tripId: 'trip',
          kind: 'expenses',
          endDate: null,
          reservationType: null,
        },
      ],
    });
    await expect(
      tripService.update('owner', 'trip', { ...input, currency: 'EUR' }),
    ).rejects.toMatchObject({ status: 422 });
  });
  it('restringe edição do item ao id, tipo e viagem autorizada', async () => {
    await tripService.saveItem('owner', 'trip', 'activities', item, 'item-id');
    expect(repo.updateItem).toHaveBeenCalledWith('trip', 'item-id', 'activities', {
      ...item,
      endDate: null,
      reservationType: null,
    });
  });
});
