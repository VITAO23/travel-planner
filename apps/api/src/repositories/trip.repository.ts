import type { TripInput, ItemInput, Kind } from '@travel/shared';
import { db } from '../config/database.js';
const include = {
  destinations: { orderBy: { position: 'asc' as const } },
  items: { orderBy: [{ date: 'asc' as const }, { time: 'asc' as const }] },
};
export const tripRepository = {
  list: (userId: string) =>
    db.trip.findMany({ where: { userId }, include, orderBy: { startDate: 'asc' } }),
  find: (userId: string, id: string) => db.trip.findFirst({ where: { id, userId }, include }),
  create: (userId: string, { destinations, ...data }: TripInput) =>
    db.trip.create({
      data: {
        ...data,
        userId,
        destinations: { create: destinations.map((name, position) => ({ name, position })) },
      },
      include,
    }),
  update: (userId: string, id: string, { destinations, ...data }: TripInput) =>
    db.trip.update({
      where: { id, userId },
      data: {
        ...data,
        destinations: {
          deleteMany: {},
          create: destinations.map((name, position) => ({ name, position })),
        },
      },
      include,
    }),
  remove: (userId: string, id: string) => db.trip.delete({ where: { id, userId } }),
  createItem: (tripId: string, kind: Kind, data: ItemInput) =>
    db.tripItem.create({ data: { ...data, tripId, kind } }),
  updateItem: (tripId: string, id: string, kind: Kind, data: ItemInput) =>
    db.tripItem.update({ where: { id, tripId, kind }, data }),
  removeItem: (tripId: string, id: string, kind: Kind) =>
    db.tripItem.delete({ where: { id, tripId, kind } }),
};
