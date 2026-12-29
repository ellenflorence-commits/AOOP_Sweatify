import { useMemo, useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import {
  getSports,
  getCourts,
  searchCourts,
  mapSport,
  mapCourt,
  toList,
} from "../api/api";
import fallbackSports from "../data/sports";
import SportFilter from "../components/SportFilter";
import CourtCard from "../components/CourtCard";
import "./Courts.css";

const JABODETABEK_CITIES = [
  "Jakarta",
  "Bogor",
  "Depok",
  "Tangerang",
  "Bekasi",
];

// Deteksi kota dari field city/location/nama lapangan (fallback kalau API belum kirim field city)
function inferCity(court) {
  if (court.city) return court.city;
  const text = `${court.location || ""} ${court.name || ""} ${court.venueName || ""}`.toLowerCase();
  if (text.includes("bogor") || text.includes("pajajaran")) return "Bogor";
  if (
    text.includes("depok") ||
    text.includes("margonda") ||
    text.includes("andara") ||
    text.includes("dos padel")
  ) {
    return "Depok";
  }
  if (
    text.includes("tangerang") ||
    text.includes("bsd") ||
    text.includes("bintaro") ||
    text.includes("serpong")
  ) {
    return "Tangerang";
  }
  if (text.includes("bekasi") || text.includes("summarecon")) return "Bekasi";
  if (
    text.includes("jakarta") ||
    text.includes("senayan") ||
    text.includes("gbk") ||
    text.includes("kemang") ||
    text.includes("cilandak")
  ) {
    return "Jakarta";
  }
  return "Other Areas";
}

export default function Courts() {
  const [params, setParams] = useSearchParams();
  const sport = params.get("sport") || "";
  const city = params.get("city") || "";
  const query = params.get("q") || "";
  const [searchText, setSearchText] = useState(query);

  // 1. Sport chips
  const sportsResult = useFetch(getSports, []);
  const sportOptions = useMemo(() => {
    const fromApi = toList(sportsResult.data).map(mapSport);
    if (fromApi.length > 0) return fromApi;
    return fallbackSports.map((s) => ({ value: s.name, label: s.name }));
  }, [sportsResult.data]);

  // 2. Fetch courts
  const courtsResult = useFetch(
    () => (query ? searchCourts(query) : getCourts(sport, city)),
    [sport, city, query],
  );

  // Filter berdasarkan sport & city
  const filteredCourts = useMemo(() => {
    let list = toList(courtsResult.data)
      .map(mapCourt)
      .map((court) => ({
        ...court,
        city: inferCity(court),
      }));

    if (query && sport) {
      list = list.filter(
        (court) => String(court.sport).toLowerCase() === sport.toLowerCase(),
      );
    }

    if (city) {
      const target = city.toLowerCase();
      list = list.filter(
        (court) => String(court.city).toLowerCase() === target,
      );
    }

    return list;
  }, [courtsResult.data, query, sport, city]);

  // Kelompokkan lapangan berdasarkan kota (urut sesuai Jabodetabek)
  const groupedCourts = useMemo(() => {
    const groups = new Map();
    for (const court of filteredCourts) {
      const key = court.city || "Other Areas";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(court);
    }

    const order = [...JABODETABEK_CITIES, "Other Areas"];
    return Array.from(groups.entries()).sort((a, b) => {
      const ia = order.indexOf(a[0]);
      const ib = order.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [filteredCourts]);

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam("q", searchText.trim());
  }

  function clearFilters() {
    setSearchText("");
    setParams(new URLSearchParams());
  }

  const hasActiveFilter = Boolean(sport || city || query);

  return (
    <main className="page-section courts-page">
      <p className="section-label">Book Court</p>
      <h2 className="section-title">Find Your Best Court</h2>

      <div className="booking-header">
        <p className="booking-header-label">🏅 Choose a sport</p>
        <SportFilter
          sports={sportOptions}
          selected={sport}
          onSelect={(value) => updateParam("sport", value)}
        />

        <p className="booking-header-label city-filter-label">
          📍 Choose a city (Jabodetabek)
        </p>
        <div
          className="city-filter"
          role="group"
          aria-label="Filter by city"
        >
          <button
            type="button"
            className={`city-chip ${city === "" ? "active" : ""}`}
            aria-pressed={city === ""}
            onClick={() => updateParam("city", "")}
          >
            All Cities
          </button>
          {JABODETABEK_CITIES.map((cityName) => (
            <button
              key={cityName}
              type="button"
              className={`city-chip ${city === cityName ? "active" : ""}`}
              aria-pressed={city === cityName}
              onClick={() => updateParam("city", cityName)}
            >
              {cityName}
            </button>
          ))}
        </div>

        <form className="court-search" onSubmit={handleSearch} role="search">
          <input
            type="search"
            className="form-input"
            placeholder="Search court by name or venue"
            aria-label="Search court by name or venue"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <button type="submit" className="btn btn-lime">
            Search
          </button>
        </form>
      </div>

      {courtsResult.loading && <p className="state-box">Loading courts...</p>}

      {!courtsResult.loading && courtsResult.error && (
        <div className="state-box is-error">
          <p>Could not load courts: {courtsResult.error}</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={courtsResult.reload}
          >
            Try again
          </button>
        </div>
      )}

      {!courtsResult.loading && !courtsResult.error && filteredCourts.length === 0 && (
        <div className="state-box">
          <p>
            No courts found
            {sport ? ` for ${sport}` : ""}
            {city ? ` in ${city}` : ""}
            {query ? ` matching "${query}"` : ""}.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!courtsResult.loading && !courtsResult.error && groupedCourts.length > 0 && (
        <div className="courts-groups">
          {groupedCourts.map(([groupCity, list]) => (
            <section key={groupCity} className="city-group">
              <div className="city-group-header">
                <h3 className="city-group-title">📍 {groupCity}</h3>
                <span className="city-group-count">
                  {list.length} {list.length === 1 ? "court" : "courts"}
                </span>
              </div>
              <div className="courts-grid">
                {list.map((court) => (
                  <CourtCard key={court.id} court={court} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Outlet />
    </main>
  );
}