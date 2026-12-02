import type { TripInput, ItemInput, Kind } from '@travel/shared';
import { tripRepository as repo } from '../repositories/trip.repository.js';
import { AppError } from '../middlewares/errors.js';
export const tripService = {
  list: repo.list,
  create: repo.create,
  async get(userId: string, id: string) {
    const trip = await repo.find(userId, id);
    if (!trip) throw new AppError(404, 'Viagem não encontrada.');
    return trip;
  },
  async update(userId: string, id: string, input: TripInput) {
    const trip = await this.get(userId, id);
    if (
      trip.items.some(
        (i) =>
          i.kind !== 'expenses' &&
          (i.date < input.startDate || (i.endDate ?? i.date) > input.endDate),
      )
    )
      throw new AppError(
        422,
        'Ajuste as atividades e reservas antes de reduzir o período da viagem.',
      );
    if (input.currency !== trip.currency && trip.items.length)
      throw new AppError(
        422,
        'Não é possível trocar a moeda de uma viagem com registros financeiros.',
      );
    return repo.update(userId, id, input);
  },
  async remove(userId: string, id: string) {
    await this.get(userId, id);
    await repo.remove(userId, id);
  },
  async saveItem(userId: string, tripId: string, kind: Kind, input: ItemInput, id?: string) {
    const trip = await this.get(userId, tripId);
    if (
      kind !== 'expenses' &&
      (input.date < trip.startDate || (input.endDate ?? input.date) > trip.endDate)
    )
      throw new AppError(422, 'A data precisa estar dentro do período da viagem.');
    if (kind === 'reservations' && !input.reservationType)
      throw new AppError(422, 'Selecione o tipo da reserva.');
    const data = {
      ...input,
      reservationType: kind === 'reservations' ? input.reservationType : null,
      endDate: kind === 'reservations' ? input.endDate : null,
    };
    return id ? repo.updateItem(tripId, id, kind, data) : repo.createItem(tripId, kind, data);
  },
  async removeItem(userId: string, tripId: string, kind: Kind, id: string) {
    await this.get(userId, tripId);
    await repo.removeItem(tripId, id, kind);
  },
};
