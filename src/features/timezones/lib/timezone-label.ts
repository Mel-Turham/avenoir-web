const offsetOf = (timeZone: string) => {
  try {
    const value =
      new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
        .formatToParts(new Date())
        .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
    return value === "GMT" ? "+00:00" : value.replace("GMT", "");
  } catch {
    return null;
  }
};

export const cityOf = (timeZone: string) =>
  (timeZone.split("/").at(-1) ?? timeZone).replaceAll("_", " ");

export const timezoneLabel = (timeZone: string) => {
  const offset = offsetOf(timeZone);
  return offset ? `(UTC${offset}) ${cityOf(timeZone)}` : timeZone;
};
