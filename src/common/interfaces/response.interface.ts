export interface MetaResponse {
  code: number;
  message: string;
}

export interface ApiResponse<T> {
  meta: MetaResponse;
  data: T;
}
