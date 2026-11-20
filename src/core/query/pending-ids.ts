const pendingIds = new Map<string, Promise<string>>();

export const resolveId = async (id: string) => (await pendingIds.get(id)) ?? id;

export const resolveNullableId = (id: string | null) =>
  id ? resolveId(id) : Promise.resolve(null);

export const trackCreation = <T extends { id: string }>(
  tempId: string,
  created: Promise<T>,
) => {
  const realId = created.then((item) => item.id);
  pendingIds.set(tempId, realId);
  realId
    .catch(() => undefined)
    .finally(() => {
      setTimeout(() => pendingIds.delete(tempId), 60_000);
    });
  return created;
};
