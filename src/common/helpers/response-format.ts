import { ApiResponse } from '../interfaces/response.interface';

export function successResponse<T>(
  data: T,
  message = 'Success',
  code = 200,
): ApiResponse<T> {
  return {
    meta: {
      code,
      message,
    },
    data,
  };
}
export function successWithPaginationResponse<T>(
  data: T[],
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  },
  message = 'Success',
  code = 200,
) {
  return {
    meta: {
      code,
      message,
    },
    data: {
      data,
      paginate: pagination,
    },
  };
}

export function errorResponse<T = any>(
  message = 'Error',
  code = 500,
  data: T | null = null,
): ApiResponse<T | null> {
  return {
    meta: {
      code,
      message,
    },
    data,
  };
}
