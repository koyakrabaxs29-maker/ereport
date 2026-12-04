// Developer ID: Oultra29
export interface ApiRequestOptionsOultra29 {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
  baseUrl?: string;
  headers?: Record<string, string>;
}

export declare function apiRequestOultra29(
  endpoint: string,
  options?: ApiRequestOptionsOultra29
): Promise<any>;
