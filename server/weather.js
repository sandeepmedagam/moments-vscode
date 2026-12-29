const cache = new Map();
const refresh = 15 * 60 * 1000;

async function json(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw Error("Location or weather unavailable");
  return response.json();
}

async function locate(headers, deployed) {
  if (deployed) {
    // Never use a serverless function's own IP as the visitor's location.
    return {
      city: decodeURIComponent(
        (headers["x-vercel-ip-city"] || "").replaceAll("+", " "),
      ),
      latitude: parseFloat(headers["x-vercel-ip-latitude"]),
      longitude: parseFloat(headers["x-vercel-ip-longitude"]),
      timeZone: headers["x-vercel-ip-timezone"],
    };
  }
  // The local server only listens on loopback, so it shares the user's network.
  const data = await json(
    "https://ipwho.is/?fields=success,city,latitude,longitude,timezone.id",
  );
  return {
    city: data.city,
    latitude: data.latitude,
    longitude: data.longitude,
    timeZone: data.timezone?.id,
  };
}

async function conditions(location) {
  const { city, latitude, longitude, timeZone } = location;
  const result = {
    city: city === "Bangalore" ? "Bengaluru" : city || null,
    timeZone,
  };
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return result;
  const query = new URLSearchParams({
    latitude: latitude.toFixed(1),
    longitude: longitude.toFixed(1),
    current: "temperature_2m,relative_humidity_2m",
  });
  const { current } = await json(
    "https://api.open-meteo.com/v1/forecast?" + query,
  ).catch(() => ({}));
  if (
    Number.isFinite(current?.temperature_2m) &&
    Number.isFinite(current?.relative_humidity_2m)
  ) {
    result.temperature = current.temperature_2m;
    result.humidity = current.relative_humidity_2m;
  }
  return result;
}

export async function weather(headers, deployed) {
  const key = deployed
    ? JSON.stringify(
        ["city", "latitude", "longitude", "timezone"].map(
          (field) => headers["x-vercel-ip-" + field],
        ),
      )
    : "localhost";
  const now = Date.now();
  const cached = cache.get(key);
  if (cached?.until > now) return cached.data;
  if (cache.size >= 128) cache.delete(cache.keys().next().value);
  const entry = { until: now + refresh };
  entry.data = locate(headers, deployed)
    .then(conditions)
    .catch(() => ({}))
    .then((result) => {
      if (result.temperature == null) entry.until = now + 60000;
      return result;
    });
  cache.set(key, entry);
  return entry.data;
}
