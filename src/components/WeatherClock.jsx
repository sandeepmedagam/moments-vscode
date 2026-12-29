import { useEffect, useState, useMemo } from "react";
import { config } from "../js/config.js";

function formatter(timeZone) {
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  try {
    return new Intl.DateTimeFormat("en-US", { ...options, timeZone });
  } catch {
    return new Intl.DateTimeFormat("en-US", options);
  }
}
const reading = (n) => (Number.isFinite(n) ? n.toFixed(1) : "—");

export default function WeatherClock() {
  const [weather, setWeather] = useState({});
  const [now, setNow] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    async function refresh() {
      let data = {};
      try {
        const response = await fetch("/weather", { signal: controller.signal });
        if (response.ok) data = await response.json();
      } catch {
        /* Keep device time available offline. */
      }
      if (controller.signal.aborted) return;
      setWeather(data);
      timer = setTimeout(
        refresh,
        data.temperature == null ? 60000 : config.clock.weatherInterval,
      );
    }
    refresh();
    setNow(new Date());
    const tick = setInterval(() => setNow(new Date()), config.clock.interval);
    return () => {
      controller.abort();
      clearInterval(tick);
      clearTimeout(timer);
    };
  }, []);
  const format = useMemo(() => formatter(weather.timeZone), [weather.timeZone]);
  const parts = now
    ? Object.fromEntries(
        format.formatToParts(now).map(({ type, value }) => [type, value]),
      )
    : {};
  return (
    <div
      className="love-dqtc4q weather-clock"
      data-component="Clock"
      draggable={false}
      tabIndex={0}
    >
      <div className="love-pczomu-container clock-frame">
        <div className="clock-bezel">
          <div className="clock-display">
            <div className="clock-row">
              <div className="clock-location">
                <time>
                  {now ? `${parts.year}/${parts.month}/${parts.day}` : "—"}
                </time>
                <div
                  className="clock-city"
                  title={weather.city || "City unavailable"}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.7" />
                  </svg>
                  <span>{weather.city || "Local time"}</span>
                </div>
              </div>
              <div className="clock-reading">
                {parts.hour || "--"}
                <span style={{ opacity: now?.getSeconds() % 2 ? 0.35 : 1 }}>
                  :
                </span>
                {parts.minute || "--"}
                <small>{parts.dayPeriod}</small>
              </div>
            </div>
            <a
              className="weather-credit"
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              title="Weather data by Open-Meteo (CC BY 4.0)"
            >
              Open-Meteo
            </a>
            <div className="clock-row">
              <div className="clock-reading" aria-label="Temperature">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
                </svg>
                {reading(weather.temperature)}
                <small>°C</small>
              </div>
              <div className="clock-reading" aria-label="Humidity">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                {reading(weather.humidity)}
                <small>%</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
