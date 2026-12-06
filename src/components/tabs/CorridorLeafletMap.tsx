"use client";

import React, { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  Polygon,
  Polyline,
  Popup,
  Tooltip,
  useMap,
} from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import { dataset, VILLAGES } from "@/lib/dataset";
import type { ExclusionZone, Village } from "@/types/farmhouse";

export type MapColorMode =
  | "composite"
  | "resale"
  | "schools"
  | "water"
  | "price"
  | "archetype"
  | "jurisdiction";

export type BasemapStyle = "topo" | "osm" | "satellite";

interface CorridorLeafletMapProps {
  colorMode: MapColorMode;
  basemap: BasemapStyle;
  visibleExclusionIds: Record<string, boolean>;
  showVetoedPins: boolean;
  showRings: boolean;
  showRunwayAxis: boolean;
  selectedVillageId: string | null;
  onSelectVillage: (village: Village) => void;
}

export function getVillagePinColor(
  v: Village,
  mode: MapColorMode
): string {
  switch (mode) {
    case "composite":
      if (v.compositeScore >= 80) return "#1F6F5B";
      if (v.compositeScore >= 76) return "#2A8A72";
      if (v.compositeScore >= 72) return "#C26D3A";
      return "#78716C";
    case "resale":
      if (v.resaleProfile.resaleScore >= 82) return "#15803D";
      if (v.resaleProfile.resaleScore >= 75) return "#1F6F5B";
      if (v.resaleProfile.resaleScore >= 65) return "#D97706";
      return "#B91C1C";
    case "schools":
      if (v.schoolProfile.schoolScore >= 85) return "#0369A1";
      if (v.schoolProfile.schoolScore >= 65) return "#0284C7";
      if (v.schoolProfile.schoolScore >= 45) return "#D97706";
      return "#B91C1C";
    case "water":
      if (v.mayJuneStressScore >= 75) return "#0369A1";
      if (v.mayJuneStressScore >= 68) return "#0284C7";
      if (v.mayJuneStressScore >= 60) return "#D97706";
      return "#B91C1C";
    case "price":
      if (v.rateSqftMid <= 260) return "#15803D";
      if (v.rateSqftMid <= 380) return "#1F6F5B";
      if (v.rateSqftMid <= 480) return "#D97706";
      return "#B91C1C";
    case "archetype":
      return v.archetype === "hill-valley" ? "#1F6F5B" : "#C26D3A";
    case "jurisdiction":
      if (v.jurisdictionType === "gram-panchayat") return "#1F6F5B";
      if (v.jurisdictionType === "uda-expansion") return "#D97706";
      return "#B91C1C";
  }
}

function getExclusionStyle(zone: ExclusionZone) {
  if (zone.severity === "HARD_VETO") {
    return {
      color: "#B91C1C",
      fillColor: "#DC2626",
      fillOpacity: 0.22,
      weight: 2,
      dashArray: undefined,
    };
  }
  if (zone.severity === "ADVISORY_VETO") {
    return {
      color: "#C26D3A",
      fillColor: "#EA580C",
      fillOpacity: 0.18,
      weight: 2,
      dashArray: "6 4",
    };
  }
  return {
    color: "#B45309",
    fillColor: "#F59E0B",
    fillOpacity: 0.14,
    weight: 1.8,
    dashArray: "5 5",
  };
}

function projectPoint(
  lat: number,
  lng: number,
  bearingDeg: number,
  distanceKm: number
): [number, number] {
  const rad = (bearingDeg * Math.PI) / 180;
  const dLat = (distanceKm * Math.cos(rad)) / 111.32;
  const dLng =
    (distanceKm * Math.sin(rad)) /
    (111.32 * Math.cos((lat * Math.PI) / 180));
  return [lat + dLat, lng + dLng];
}

function MapFlyController({
  selectedVillage,
}: {
  selectedVillage: Village | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (selectedVillage) {
      map.flyTo([selectedVillage.lat, selectedVillage.lng], 12, {
        duration: 0.65,
      });
    }
  }, [map, selectedVillage]);
  return null;
}

export default function CorridorLeafletMap({
  colorMode,
  basemap,
  visibleExclusionIds,
  showVetoedPins,
  showRings,
  showRunwayAxis,
  selectedVillageId,
  onSelectVillage,
}: CorridorLeafletMapProps) {
  const center: [number, number] = [
    dataset.metadata.cityCenter.lat,
    dataset.metadata.cityCenter.lng,
  ];
  const arpLat = dataset.metadata.dabokAirportArp.lat;
  const arpLng = dataset.metadata.dabokAirportArp.lng;
  const arp: [number, number] = useMemo(() => [arpLat, arpLng], [arpLat, arpLng]);

  // RWY 08/26 (072° / 252°) centerline extending 15 km each direction from Dabok ARP
  const runwayAxis: LatLngExpression[] = useMemo(() => {
    const westEnd = projectPoint(arp[0], arp[1], 252, 13);
    const eastEnd = projectPoint(arp[0], arp[1], 72, 16);
    return [westEnd, arp, eastEnd];
  }, [arp]);

  const selectedVillage = useMemo(
    () => VILLAGES.find((v) => v.id === selectedVillageId) ?? null,
    [selectedVillageId]
  );

  // Convert GeoJSON [lng, lat] polygon coordinates cleanly to Leaflet [lat, lng]
  const renderedExclusions = useMemo(() => {
    return dataset.exclusionZones
      .filter((z) => visibleExclusionIds[z.id] !== false)
      .map((z) => {
        const ring = z.polygon_geojson?.coordinates?.[0] ?? [];
        const positions: [number, number][] = ring.map(([lng, lat]) => [
          lat,
          lng,
        ]);
        return { zone: z, positions };
      });
  }, [visibleExclusionIds]);

  const tileUrl =
    basemap === "topo"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
      : basemap === "satellite"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

  const tileAttribution =
    basemap === "osm"
      ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      : "Tiles &copy; Esri — Esri, USGS, NOAA, OpenStreetMap contributors";

  return (
    <MapContainer
      center={center}
      zoom={10}
      scrollWheelZoom={true}
      className="w-full h-full z-0"
    >
      <TileLayer key={basemap} url={tileUrl} attribution={tileAttribution} />
      {basemap === "satellite" && (
        <TileLayer
          key="satellite-labels"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
          attribution=""
        />
      )}
      <MapFlyController selectedVillage={selectedVillage} />

      {/* 15 km & 30 km Concentric Distance Rings around Surajpole */}
      {showRings && (
        <>
          <Circle
            center={center}
            radius={15000}
            pathOptions={{
              color: "#47554F",
              weight: 1.5,
              dashArray: "6 6",
              fillOpacity: 0,
            }}
          >
            <Tooltip sticky>15 km Inner Radius (Surajpole)</Tooltip>
          </Circle>
          <Circle
            center={center}
            radius={30000}
            pathOptions={{
              color: "#1F6F5B",
              weight: 1.75,
              dashArray: "8 6",
              fillOpacity: 0,
            }}
          >
            <Tooltip sticky>30 km Target Outer Radius (Surajpole)</Tooltip>
          </Circle>
        </>
      )}

      {/* All 7 Red / Caution Exclusion Zone Polygons */}
      {renderedExclusions.map(({ zone, positions }) => (
        <Polygon
          key={zone.id}
          positions={positions}
          pathOptions={getExclusionStyle(zone)}
        >
          <Popup maxWidth={300}>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                    zone.severity === "HARD_VETO"
                      ? "bg-veto-100 text-veto-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {zone.severity.replace("_", " ")}
                </span>
                <span className="text-[11px] text-charcoal-500">
                  {zone.buffer_radius_km} km buffer
                </span>
              </div>
              <div className="font-semibold text-charcoal leading-snug">
                {zone.name}
              </div>
              <p className="text-charcoal-600 leading-relaxed text-[11px]">
                {zone.contamination_evidence}
              </p>
              {zone.affected_villages_vetoed.length > 0 && (
                <div className="pt-1 border-t border-sandstone-200 text-[10px] text-charcoal-500">
                  <strong className="text-charcoal-700">Affected:</strong>{" "}
                  {zone.affected_villages_vetoed.slice(0, 6).join(", ")}
                  {zone.affected_villages_vetoed.length > 6 ? "…" : ""}
                </div>
              )}
            </div>
          </Popup>
        </Polygon>
      ))}

      {/* Dabok Airport RWY 08/26 Axis Line */}
      {showRunwayAxis && (
        <Polyline
          positions={runwayAxis}
          pathOptions={{
            color: "#B45309",
            weight: 2.2,
            dashArray: "8 6",
            opacity: 0.85,
          }}
        >
          <Tooltip sticky>
            Dabok Airport (VAUD) RWY 08/26 Axis — {dataset.metadata.dabokAirportArp.runwayOrientation}
          </Tooltip>
        </Polyline>
      )}

      {/* Surajpole City Center Anchor */}
      <CircleMarker
        center={center}
        radius={7}
        pathOptions={{
          color: "#FFFFFF",
          fillColor: "#1C2421",
          fillOpacity: 1,
          weight: 2.5,
        }}
      >
        <Tooltip direction="top" offset={[0, -6]}>
          <span className="font-semibold">Surajpole City Center</span> (0 km)
        </Tooltip>
        <Popup>
          <div className="text-xs space-y-1">
            <div className="font-bold text-charcoal">
              {dataset.metadata.cityCenter.name}
            </div>
            <div className="text-charcoal-500 font-mono text-[11px]">
              {center[0]}, {center[1]}
            </div>
            <div className="text-charcoal-600">
              Anchor for 15 km & 30 km distance rings.
            </div>
          </div>
        </Popup>
      </CircleMarker>

      {/* Dabok Airport ARP Marker */}
      <CircleMarker
        center={arp}
        radius={7}
        pathOptions={{
          color: "#FFFFFF",
          fillColor: "#B45309",
          fillOpacity: 1,
          weight: 2.5,
        }}
      >
        <Tooltip direction="top" offset={[0, -6]}>
          <span className="font-semibold">Dabok Airport ARP</span> (RWY 08/26)
        </Tooltip>
        <Popup>
          <div className="text-xs space-y-1">
            <div className="font-bold text-charcoal">
              {dataset.metadata.dabokAirportArp.name}
            </div>
            <div className="text-charcoal-500 font-mono text-[11px]">
              {arp[0]}, {arp[1]}
            </div>
            <div className="text-amber-800 font-medium">
              Runway: {dataset.metadata.dabokAirportArp.runwayOrientation}
            </div>
          </div>
        </Popup>
      </CircleMarker>

      {/* Optional 13 Vetoed / Excluded Pocket Warning Pins */}
      {showVetoedPins &&
        dataset.vetoedPockets.map((vp) => (
          <CircleMarker
            key={vp.id}
            center={[vp.lat, vp.lng]}
            radius={6}
            pathOptions={{
              color: "#7F1D1D",
              fillColor: "#DC2626",
              fillOpacity: 0.9,
              weight: 2,
            }}
          >
            <Tooltip direction="top" offset={[0, -4]}>
              <span className="text-veto-700 font-semibold">
                [{vp.action}] {vp.name}
              </span>
            </Tooltip>
            <Popup maxWidth={270}>
              <div className="text-xs space-y-1">
                <span className="inline-block px-1.5 py-0.5 rounded bg-veto-100 text-veto-700 font-bold text-[10px]">
                  {vp.action} • {vp.category}
                </span>
                <div className="font-semibold text-charcoal">{vp.name}</div>
                <div className="text-[11px] text-charcoal-500 tabular-nums">
                  {vp.straightLineKm} km SL • {vp.roadKm} km road
                </div>
                <p className="text-[11px] text-charcoal-700 leading-relaxed">
                  {vp.reason}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

      {/* All 18 Verified Clean Village Pins */}
      {VILLAGES.map((v) => {
        const isSelected = v.id === selectedVillageId;
        const fill = getVillagePinColor(v, colorMode);
        const radius = isSelected ? 12 : v.isTop5 ? 10 : 8;
        return (
          <CircleMarker
            key={v.id}
            center={[v.lat, v.lng]}
            radius={radius}
            eventHandlers={{
              click: () => onSelectVillage(v),
            }}
            pathOptions={{
              color: isSelected ? "#1C2421" : "#FFFFFF",
              fillColor: fill,
              fillOpacity: 0.95,
              weight: isSelected ? 3.5 : v.isTop5 ? 2.5 : 2,
            }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <div className="text-xs">
                <span className="font-bold">
                  #{v.overallRank} {v.name}
                </span>
                <div className="text-[11px] text-charcoal-600 tabular-nums">
                  Score {v.compositeScore} • ₹{v.rateSqftMid}/sq ft • Water{" "}
                  {v.mayJuneStressScore}/{v.twelveMonthWaterScore}
                </div>
                <div className="text-[10px] text-charcoal-500 tabular-nums">
                  Resale {v.resaleProfile.resaleScore} ({v.resaleProfile.estimatedExitMonths}) • Schools{" "}
                  {v.schoolProfile.schoolScore} (~{v.schoolProfile.nearestSchoolDriveMin}m)
                </div>
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
