# ADR-0003: Zero-API-Key GIS Basemaps (Esri Topo / OSM / Satellite) Replacing Carto

- **Status:** Accepted
- **Date:** 2026-12-06

## Context
During initial deployment to Vercel (`udaipur_farm_house`), Carto Positron basemap tiles (`basemaps.cartocdn.com`) began returning **`carto.com/basemaps/apikey — API KEY REQUIRED`**, leaving the interactive corridor map blank for end users. At the same time, the user asked whether adding a Google Maps API key was worth it (Google Maps requires billing setup with $200/mo / 2026 Essentials free-tier caps and client-side key exposure risks).

## Decision
1. **Permanently remove Carto tiles** from `CorridorLeafletMap.tsx`.
2. **Use 3 verified free, zero-API-key tile providers** in React-Leaflet:
   - **`topo` (Default):** Esri World Topo Map (`https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`) — ideal for showing Aravalli ridge relief, valleys, lakes, and highways.
   - **`osm`:** OpenStreetMap Standard (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) — crisp road/village detail.
   - **`satellite`:** Esri World Imagery + Esri Reference Boundaries & Places overlay — lets buyers inspect terrain, greenery, and road widths directly.
3. **Do NOT require a Google Maps JS API key.** Instead, provide **free zero-key Google Maps URL deep links** (`https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`) inside the Map Detail Drawer so users can jump straight to Google Maps Street View / navigation in one click.

## Consequences
- Zero billing accounts, zero API-key env vars to rotate, zero risk of quota-broken maps on Vercel, and superior topographic visibility for Aravalli hill-valley land selection.
- **Invariant:** Never reintroduce Carto basemaps without a funded enterprise key.
