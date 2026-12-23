import { useQuery } from "@tanstack/react-query";

import { api, ApiError } from "./api";
import type { Order } from "./types";

export type Resource =
  | "users"
  | "products"
  | "categories"
  | "subCategories"
  | "brands"
  | "coupon"
  | "reviews";

type ListResponse<T> = { totalResults: number; data: T[] };

const PAGE_SIZE = 50; // the largest page the API allows

/**
 * Loads every record of a list endpoint. The tables search, sort and page in the
 * browser, because the API's counts ignore filters and its search skips emails and codes.
 */
export async function fetchAll<T>(path: string): Promise<T[]> {
  const get = (page: number) =>
    api<ListResponse<T>>(`${path}?limit=${PAGE_SIZE}&page=${page}&sort=-createdAt`);

  const first = await get(1);
  if (first.data.length < PAGE_SIZE) return first.data;

  const pages = Math.ceil(first.totalResults / PAGE_SIZE);
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => get(i + 2)));
  return [first, ...rest].flatMap((response) => response.data);
}

export function useList<T>(resource: Resource) {
  return useQuery({ queryKey: [resource, "all"], queryFn: () => fetchAll<T>(resource) });
}

export function useItem<T>(resource: Resource, id: string) {
  return useQuery({
    queryKey: [resource, "one", id],
    queryFn: async () => {
      const { data } = await api<{ data: T[] }>(`${resource}/${id}`);
      if (!data[0]) throw new ApiError("Not found", 404);
      return data[0];
    },
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["order", "all"],
    queryFn: async () => {
      const { allOrders } = await api<{ allOrders: Order[] }>("order");
      return allOrders.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** Index records by id, to show names where the API only returns ids. */
export function byId<T extends { _id: string }>(items: T[] | undefined) {
  return new Map((items ?? []).map((item) => [item._id, item]));
}
