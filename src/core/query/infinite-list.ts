import type { InfiniteData } from "@tanstack/react-query";

type Identified = { id: string };

export const flattenPages = <K extends string, T>(
  data: InfiniteData<Record<K, T[]>>,
  key: K,
) => data.pages.flatMap((page) => page[key]);

export const updateInfiniteList = <
  K extends string,
  T extends Identified,
  P extends Record<K, T[]>,
>(
  data: InfiniteData<P> | undefined,
  key: K,
  change: (items: T[]) => T[],
): InfiniteData<P> | undefined => {
  const [first, ...rest] = data?.pages ?? [];
  if (!data || !first) return data;
  return {
    ...data,
    pages: [
      { ...first, [key]: change(flattenPages(data, key)) },
      ...rest.map((page) => ({ ...page, [key]: [] })),
    ],
  };
};

export const upsertItem =
  <T extends Identified>(item: T) =>
  (items: T[]) =>
    items.some((i) => i.id === item.id)
      ? items.map((i) => (i.id === item.id ? item : i))
      : [...items, item];

export const removeItem =
  <T extends Identified>(id: string) =>
  (items: T[]) =>
    items.filter((i) => i.id !== id);
