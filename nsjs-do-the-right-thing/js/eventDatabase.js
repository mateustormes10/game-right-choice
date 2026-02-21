let cachedEvents = null;

export async function loadEvents() {
  if (cachedEvents) return cachedEvents;

  const url = new URL('../data/events.json', import.meta.url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Falha ao carregar events.json: ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('events.json deve ser um array');

  cachedEvents = data;
  return cachedEvents;
}
