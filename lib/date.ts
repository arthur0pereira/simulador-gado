const format = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export const dateTime = (date: Date | null) => (date ? format.format(date) : "Nunca");
