export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'TravelPlanner',
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Não foi possível conectar. Verifique sua conexão e tente novamente.', 0);
  }
  if (response.status === 204) return undefined as T;
  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      'O serviço está indisponível. Tente novamente em alguns instantes.',
      response.status,
    );
  }
  if (!response.ok) {
    const fields = data.issues?.fieldErrors;
    const detail = fields ? Object.values(fields).flat().join(' ') : '';
    throw new ApiError(
      detail || data.message || 'Não foi possível concluir a operação.',
      response.status,
    );
  }
  return data as T;
}
export const json = (body: unknown) => JSON.stringify(body);
