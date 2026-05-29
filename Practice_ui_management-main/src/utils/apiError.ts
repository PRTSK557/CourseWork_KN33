import { isAxiosError } from 'axios';

export interface ApiErrorDetails {
  title: string;
  message: string;
  status?: number;
  validationErrors?: Record<string, string[]>;
}

export function parseApiError(error: unknown): ApiErrorDetails {
  if (!isAxiosError(error)) {
    return {
      title: 'Unexpected error',
      message: error instanceof Error ? error.message : 'Something went wrong.',
    };
  }

  const status = error.response?.status;
  const data = error.response?.data as Record<string, unknown> | undefined;

  if (data && typeof data === 'object' && 'errors' in data && data.errors) {
    const validationErrors = data.errors as Record<string, string[]>;
    const firstKey = Object.keys(validationErrors)[0];
    const firstMessage = firstKey ? validationErrors[firstKey]?.[0] : undefined;

    return {
      title: 'Validation failed',
      message: firstMessage ?? 'Please check the form and try again.',
      status,
      validationErrors,
    };
  }

  const messageField = data?.message;
  if (messageField && typeof messageField === 'object' && messageField !== null) {
    const nested = messageField as { description?: string; code?: string };
    return {
      title: nested.code ?? 'Request failed',
      message: nested.description ?? 'The server rejected this request.',
      status,
    };
  }

  if (typeof messageField === 'string') {
    return { title: 'Request failed', message: messageField, status };
  }

  if (typeof data?.detail === 'string') {
    return { title: 'Request failed', message: data.detail, status };
  }

  if (typeof data?.title === 'string') {
    return {
      title: data.title,
      message: typeof data.detail === 'string' ? data.detail : 'Request failed.',
      status,
    };
  }

  if (status === 401) {
    return { title: 'Unauthorized', message: 'Invalid email or password.', status };
  }

  if (status === 400) {
    return { title: 'Bad request', message: 'The request could not be processed.', status };
  }

  return {
    title: 'Network error',
    message: error.message || 'Unable to reach the server.',
    status,
  };
}
