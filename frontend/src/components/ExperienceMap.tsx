import React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FC } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import type { LatLngBounds, Map as LeafletMap } from "leaflet";
import type { Experience } from "../types/experience";
import { DEFAULT_CENTER, DEFAULT_ZOOM, MAP_ATTRIBUTION, MAP_TILE_URL } from "../lib/leafletSetup";

interface ExperienceMapProps {
  experiences: Experience[];
  focusLocation?: { lat: number; lon: number } | null;
  onViewportChange?: (payload: { center: { lat: number; lon: number }; radiusKm: number }) => void;
  displayMode?: "cluster" | "single";
}

interface ClusterGroup {
  lat: number;
  lon: number;
  count: number;
  experiences: Experience[];
}

const clusterThresholdZoom = 10;

const MapZoomTracker: FC<{ onChange: (zoom: number) => void }> = ({ onChange }) => {
  useMapEvents({
    zoomend(event) {
      onChange(event.target.getZoom());
    },
  });
  return null;
};

const ViewportTracker: FC<{ onViewportChange?: (payload: { center: { lat: number; lon: number }; radiusKm: number }) => void }> = ({
  onViewportChange,
}) => {
  const map = useMap();
  const userInteractionRef = useRef(false);

  useMapEvents({
    dragstart() {
      userInteractionRef.current = true;
    },
    zoomstart() {
      userInteractionRef.current = true;
    },
    moveend() {
      if (!onViewportChange || !userInteractionRef.current) {
        userInteractionRef.current = false;
        return;
      }
      const bounds = map.getBounds();
      const center = bounds.getCenter();
      const radiusKm = Math.max(10, calculateRadiusKm(bounds));
      onViewportChange({
        center: { lat: center.lat, lon: center.lng },
        radiusKm,
      });
      userInteractionRef.current = false;
    },
  });

  return null;
};

const ClustersLayer: FC<{
  experiences: Experience[];
  zoom: number;
}> = ({ experiences, zoom }) => {
  const map = useMap();

  if (zoom < clusterThresholdZoom) {
    const groups = groupExperiences(experiences);
    return (
      <>
        {groups.map((group) => {
          const radius = Math.min(40, 16 + group.count * 3);
          return (
            <CircleMarker
              key={`${group.lat}-${group.lon}`}
              center={[group.lat, group.lon]}
              radius={radius}
              pathOptions={{ color: "#155dfc", fillColor: "#155dfc", fillOpacity: 0.7 }}
              eventHandlers={{
                click: () => {
                  const nextZoom = Math.min(zoom + 2, 14);
                  map.flyTo([group.lat, group.lon], nextZoom, { duration: 0.6 });
                },
              }}
            >
              <Popup>
                <p className="text-sm font-semibold">{group.count} experiencias cercanas</p>
                <ul className="mt-2 space-y-1 text-xs">
                  {group.experiences.slice(0, 3).map((experience) => (
                    <li key={experience.id}>{experience.name}</li>
                  ))}
                  {group.count > 3 && <li>y más...</li>}
                </ul>
              </Popup>
            </CircleMarker>
          );
        })}
      </>
    );
  }

  return <MarkersLayer experiences={experiences} />;
};

const MarkersLayer: FC<{ experiences: Experience[] }> = ({ experiences }) => (
  <>
    {experiences.map((experience) => (
      <Marker key={experience.id} position={[experience.coordinates.lat, experience.coordinates.lon]}>
        <Popup minWidth={240} className="text-slate-900">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900">{experience.name}</p>
            <p className="text-xs text-slate-600">
              {experience.locationName}, {experience.region}
            </p>
            <p className="text-xs text-slate-700">
              ⭐ {experience.averageRating != null ? experience.averageRating.toFixed(1) : "Sin rating"} ·{" "}
              {experience.reviewCount} reseñas
            </p>
            <Link
              to={`/experiences/${experience.id}`}
              className="inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
            >
              Ver detalle
            </Link>
          </div>
        </Popup>
      </Marker>
    ))}
  </>
);

const groupExperiences = (experiences: Experience[]): ClusterGroup[] => {
  const mapGroups = new Map<string, ClusterGroup>();
  experiences.forEach((experience) => {
    const key = `${experience.coordinates.lat.toFixed(1)}-${experience.coordinates.lon.toFixed(1)}`;
    const existing = mapGroups.get(key);
    if (existing) {
      existing.count += 1;
      existing.experiences.push(experience);
    } else {
      mapGroups.set(key, {
        lat: experience.coordinates.lat,
        lon: experience.coordinates.lon,
        count: 1,
        experiences: [experience],
      });
    }
  });

  return Array.from(mapGroups.values());
};

const calculateRadiusKm = (bounds: LatLngBounds): number => {
  const center = bounds.getCenter();
  const edge = bounds.getNorthEast();
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(edge.lat - center.lat);
  const dLon = toRadians(edge.lng - center.lng);
  const lat1 = toRadians(center.lat);
  const lat2 = toRadians(edge.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const earthRadiusKm = 6371;
  return earthRadiusKm * c;
};

export const ExperienceMap: FC<ExperienceMapProps> = ({
  experiences,
  focusLocation,
  onViewportChange,
  displayMode = "cluster",
}) => {
  const mapRef = useRef<LeafletMap | null>(null);
  const [center, setCenter] = useState<[number, number]>([
    focusLocation?.lat ?? DEFAULT_CENTER.lat,
    focusLocation?.lon ?? DEFAULT_CENTER.lon,
  ]);
  const [zoomLevel, setZoomLevel] = useState(focusLocation ? Math.max(DEFAULT_ZOOM, 9) : DEFAULT_ZOOM);

  useEffect(() => {
    if (focusLocation && mapRef.current) {
      const targetZoom = Math.max(DEFAULT_ZOOM, 9);
      const nextCenter: [number, number] = [focusLocation.lat, focusLocation.lon];
      setCenter(nextCenter);
      setZoomLevel(targetZoom);
      mapRef.current.flyTo(nextCenter, targetZoom, { duration: 0.6 });
    }
  }, [focusLocation]);

  const effectiveExperiences = experiences.length > 0 ? experiences : [];

  const handleViewportChange = useCallback(
    (payload: { center: { lat: number; lon: number }; radiusKm: number }) => {
      setCenter([payload.center.lat, payload.center.lon]);
      onViewportChange?.(payload);
    },
    [onViewportChange]
  );

  return (
    <div className="h-[480px] w-full overflow-hidden rounded-3xl border border-slate-200">
      <MapContainer
        center={center}
        zoom={zoomLevel}
        className="h-full w-full"
        scrollWheelZoom
        minZoom={3}
        maxZoom={16}
        whenCreated={(mapInstance) => {
          mapRef.current = mapInstance;
          mapInstance.setView(center, zoomLevel, { animate: false });
        }}
      >
        <TileLayer attribution={MAP_ATTRIBUTION} url={MAP_TILE_URL} />
        <MapZoomTracker onChange={setZoomLevel} />
        <ViewportTracker onViewportChange={handleViewportChange} />
        {effectiveExperiences.length === 0 ? null : displayMode === "single" ? (
          <MarkersLayer experiences={effectiveExperiences} />
        ) : (
          <ClustersLayer experiences={effectiveExperiences} zoom={zoomLevel} />
        )}
      </MapContainer>
    </div>
  );
};
