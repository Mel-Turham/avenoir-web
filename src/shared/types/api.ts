export type ApiSuccess<T> = { status: "success" } & T;

export type ApiErrorSource = "body" | "params" | "query";

export type ApiErrorDetail = {
  source: ApiErrorSource;
  field: string;
  message: string;
};

export type ApiErrorBody = {
  status: "error";
  message: string;
  errors?: ApiErrorDetail[];
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = T & { pagination: Pagination };

export type PaginationQuery = {
  page?: number;
  limit?: number;
};

export type MessageResponse = { message: string };
