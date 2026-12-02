import type { RequestHandler } from 'express';
import { resourceId as id, resourceKind as kind } from '../schemas/params.js';
import { tripSchema, itemSchema } from '@travel/shared';
import { tripService as service } from '../services/trip.service.js';
export const list: RequestHandler = async (_req, res) => {
  res.json(await service.list(res.locals.user.id));
};
export const create: RequestHandler = async (req, res) => {
  res.status(201).json(await service.create(res.locals.user.id, tripSchema.parse(req.body)));
};
export const get: RequestHandler = async (req, res) => {
  res.json(await service.get(res.locals.user.id, id(req.params.id)));
};
export const update: RequestHandler = async (req, res) => {
  res.json(await service.update(res.locals.user.id, id(req.params.id), tripSchema.parse(req.body)));
};
export const remove: RequestHandler = async (req, res) => {
  await service.remove(res.locals.user.id, id(req.params.id));
  res.status(204).end();
};
export const saveItem: RequestHandler = async (req, res) => {
  res
    .status(req.params.itemId ? 200 : 201)
    .json(
      await service.saveItem(
        res.locals.user.id,
        id(req.params.id),
        kind(req.params.kind),
        itemSchema.parse(req.body),
        req.params.itemId ? id(req.params.itemId) : undefined,
      ),
    );
};
export const removeItem: RequestHandler = async (req, res) => {
  await service.removeItem(
    res.locals.user.id,
    id(req.params.id),
    kind(req.params.kind),
    id(req.params.itemId),
  );
  res.status(204).end();
};
