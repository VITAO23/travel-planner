import { z } from 'zod';
import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  OpenApiGeneratorV3,
} from '@asteasolutions/zod-to-openapi';
import {
  registerSchema,
  loginSchema,
  forgotSchema,
  resetSchema,
  profileSchema,
  tripSchema,
  itemSchema,
} from '@travel/shared';
extendZodWithOpenApi(z);
const registry = new OpenAPIRegistry();
registry.registerComponent('securitySchemes', 'session', {
  type: 'apiKey',
  in: 'cookie',
  name: 'session',
});
const user = z.object({ id: z.string().uuid(), name: z.string(), email: z.string().email() });
const item = itemSchema.safeExtend({
  id: z.string().uuid(),
  tripId: z.string().uuid(),
  kind: z.enum(['activities', 'expenses', 'reservations']),
});
const trip = z.object({
  ...tripSchema.shape,
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  destinations: z.array(z.object({ id: z.string().uuid(), name: z.string() })),
  items: z.array(item),
});
const error = {
  description: 'Erro de validação, autenticação, autorização ou recurso não encontrado',
  content: { 'application/json': { schema: z.object({ message: z.string() }) } },
};
const idParams = z.object({ id: z.string().uuid() });
function route(
  method: 'get' | 'post' | 'patch' | 'put' | 'delete',
  path: string,
  summary: string,
  body?: z.ZodTypeAny,
  response?: z.ZodTypeAny,
  secure = true,
  status = 200,
  params?: z.ZodObject,
) {
  registry.registerPath({
    method,
    path,
    summary,
    tags: [path.includes('/auth') ? 'Autenticação' : 'Viagens'],
    security: secure ? [{ session: [] }] : [],
    request: {
      params,
      headers:
        method === 'get' ? undefined : z.object({ 'X-Requested-With': z.literal('TravelPlanner') }),
      body: body
        ? { required: true, content: { 'application/json': { schema: body } } }
        : undefined,
    },
    responses: {
      [status]: {
        description: status === 204 ? 'Operação concluída' : 'Sucesso',
        ...(response ? { content: { 'application/json': { schema: response } } } : {}),
      },
      400: error,
      401: error,
      403: error,
      404: error,
      409: error,
      422: error,
      429: error,
      500: error,
    },
  });
}
route('post', '/auth/register', 'Cadastrar usuário', registerSchema, user, false, 201);
route('post', '/auth/login', 'Iniciar sessão', loginSchema, user, false);
route(
  'post',
  '/auth/forgot-password',
  'Solicitar recuperação',
  forgotSchema,
  z.object({ message: z.string() }),
  false,
);
route(
  'post',
  '/auth/reset-password',
  'Redefinir senha e revogar sessões',
  resetSchema,
  undefined,
  false,
  204,
);
route('post', '/auth/logout', 'Encerrar sessão', undefined, undefined, true, 204);
route('get', '/auth/me', 'Consultar perfil', undefined, user);
route('patch', '/auth/me', 'Atualizar perfil', profileSchema, user);
route('get', '/trips', 'Listar viagens do usuário', undefined, z.array(trip));
route('post', '/trips', 'Criar viagem', tripSchema, trip, true, 201);
route('get', '/trips/{id}', 'Consultar viagem', undefined, trip, true, 200, idParams);
route('put', '/trips/{id}', 'Atualizar viagem', tripSchema, trip, true, 200, idParams);
route(
  'delete',
  '/trips/{id}',
  'Excluir viagem e registros vinculados',
  undefined,
  undefined,
  true,
  204,
  idParams,
);
for (const kind of ['activities', 'expenses', 'reservations']) {
  route('post', `/trips/{id}/${kind}`, `Adicionar ${kind}`, itemSchema, item, true, 201, idParams);
  route(
    'put',
    `/trips/{id}/${kind}/{itemId}`,
    `Editar ${kind}`,
    itemSchema,
    item,
    true,
    200,
    idParams.extend({ itemId: z.string().uuid() }),
  );
  route(
    'delete',
    `/trips/{id}/${kind}/{itemId}`,
    `Excluir ${kind}`,
    undefined,
    undefined,
    true,
    204,
    idParams.extend({ itemId: z.string().uuid() }),
  );
}
export const openapi = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.3',
  info: {
    title: 'Travel Planner API',
    version: '1.0.0',
    description:
      'Valores monetários em centavos; datas em YYYY-MM-DD. Autenticação via cookie HttpOnly. Envie X-Requested-With: TravelPlanner em todas as mutações. Despesas são valores realizados; reservas e atividades são previsões, sem conversão cambial automática.',
  },
  servers: [{ url: '/api' }],
});
