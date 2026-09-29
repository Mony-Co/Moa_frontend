import { API_BASE_URL } from '../config/api';
import {getSession} from '../features/auth/api/sessionStore';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  accessToken?: string;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function isApiPayload(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { accessToken, body, headers, ...requestOptions } = options;
  const bearerToken = accessToken ?? (path === '/auth/kakao' ? null : (await getSession())?.accessToken);
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseText = await response.text();
  const contentType = response.headers.get('content-type') ?? '';
  let payload: Record<string, unknown> = {};

  if (responseText) {
    if (!contentType.includes('application/json')) {
      const preview = responseText.replace(/\s+/g, ' ').slice(0, 160);
      throw new ApiError(
        response.status,
        'NON_JSON_RESPONSE',
        `서버가 JSON이 아닌 응답을 반환했습니다. (${preview})`,
      );
    }

    try {
      const parsedPayload: unknown = JSON.parse(responseText);
      if (!isApiPayload(parsedPayload)) {
        throw new Error('Response payload is not an object');
      }
      payload = parsedPayload;
    } catch {
      throw new ApiError(
        response.status,
        'INVALID_JSON_RESPONSE',
        '서버 응답 JSON을 해석하지 못했습니다.',
      );
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      typeof payload.code === 'string' ? payload.code : 'UNKNOWN_ERROR',
      typeof payload.message === 'string'
        ? payload.message
        : `서버 오류 (${response.status})`,
    );
  }

  if (!('data' in payload)) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      '서버 응답 형식이 올바르지 않습니다.',
    );
  }

  return payload.data as T;
}

export async function apiFormDataRequest<T>(
  path: string,
  formData: FormData,
  accessToken?: string,
): Promise<T> {
  const bearerToken = accessToken ?? (await getSession())?.accessToken;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
    },
    body: formData,
  });

  const responseText = await response.text();
  const contentType = response.headers.get('content-type') ?? '';
  let payload: Record<string, unknown> = {};

  if (responseText) {
    if (!contentType.includes('application/json')) {
      const preview = responseText.replace(/\s+/g, ' ').slice(0, 160);
      throw new ApiError(
        response.status,
        'NON_JSON_RESPONSE',
        `서버가 JSON이 아닌 응답을 반환했습니다. (${preview})`,
      );
    }

    try {
      const parsedPayload: unknown = JSON.parse(responseText);
      if (!isApiPayload(parsedPayload)) {
        throw new Error('Response payload is not an object');
      }
      payload = parsedPayload;
    } catch {
      throw new ApiError(
        response.status,
        'INVALID_JSON_RESPONSE',
        '서버 응답 JSON을 해석하지 못했습니다.',
      );
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      typeof payload.code === 'string' ? payload.code : 'UNKNOWN_ERROR',
      typeof payload.message === 'string'
        ? payload.message
        : `서버 오류 (${response.status})`,
    );
  }

  if (!('data' in payload)) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      '서버 응답 형식이 올바르지 않습니다.',
    );
  }

  return payload.data as T;
}
