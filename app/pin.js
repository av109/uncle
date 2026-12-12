"use client";
import { useEffect, useRef } from "react";
import { origin } from "./distance.mjs";
export default function Pin({ point, choose }) {
  const ref = useRef(null),
    mapRef = useRef(null),
    marker = useRef(null);
  useEffect(() => {
    let stopped = false;
    import("leaflet").then(({ default: L }) => {
      if (stopped) return;
      const m = (mapRef.current = L.map(ref.current).setView(
        point || origin,
        point ? 16 : 13,
      ));
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      }).addTo(m);
      L.circleMarker(origin, {
        radius: 6,
        color: "#004735",
        fillColor: "#ffc548",
        fillOpacity: 1,
      })
        .bindTooltip("UNCLE Restaurant")
        .addTo(m);
      const pin = (marker.current = L.marker(point || origin, {
        draggable: true,
        icon: L.divIcon({
          className: "drop",
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        }),
      }));
      if (point) pin.addTo(m);
      pin.on("dragend", () => {
        const p = pin.getLatLng();
        choose([p.lat, p.wrap().lng]);
      });
      m.on("click", ({ latlng }) => choose([latlng.lat, latlng.wrap().lng]));
    });
    return () => {
      stopped = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);
  useEffect(() => {
    const m = mapRef.current;
    if (m && !point) marker.current.remove();
    if (m && point) {
      marker.current.setLatLng(point).addTo(m);
      m.setView(point, m.getZoom(), { animate: false });
    }
  }, [point]);
  return (
    <div className="pinMap" ref={ref} aria-label="Delivery location map" />
  );
}
