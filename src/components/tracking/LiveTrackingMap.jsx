'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { Navigation, Radio, MapPin } from 'lucide-react';

export default function LiveTrackingMap({ order, socketLive = false }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef(null);
  const fittedOrderRef = useRef(null);

  const origin = order?.originLocation;
  const destination = order?.destinationLocation;
  const live = order?.liveLocation;
  const checkpoints = order?.routeCheckpoints || [];

  useEffect(() => {
    let cancelled = false;

    async function renderMap() {
      if (!mapContainerRef.current || !live?.lat || !destination?.lat) return;
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      if (!mapRef.current) {
        mapRef.current = L.map(mapContainerRef.current, {
          zoomControl: true,
          scrollWheelZoom: false,
          attributionControl: true,
        }).setView([live.lat, live.lng], 6);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 19,
        }).addTo(mapRef.current);

        layersRef.current = L.layerGroup().addTo(mapRef.current);
      }

      const map = mapRef.current;
      const group = layersRef.current;
      group.clearLayers();

      const originPt = origin?.lat != null ? [origin.lat, origin.lng] : [18.9281, 72.8321];
      const livePt = [live.lat, live.lng];
      const destPt = [destination.lat, destination.lng];

      // Completed path (solid pink)
      const reachedPoints = checkpoints.filter((c) => c.reached).map((c) => [c.lat, c.lng]);
      const completedPath = [originPt, ...reachedPoints, livePt];
      L.polyline(completedPath, {
        color: '#f53f85',
        weight: 4,
        opacity: 0.95,
      }).addTo(group);

      // Remaining path (dashed dark)
      if (order.orderStatus !== 'Delivered') {
        L.polyline([livePt, destPt], {
          color: '#111111',
          weight: 3,
          dashArray: '8 8',
          opacity: 0.65,
        }).addTo(group);
      }

      // Intermediate checkpoints
      checkpoints.forEach((cp) => {
        L.circleMarker([cp.lat, cp.lng], {
          radius: 5,
          fillColor: cp.reached ? '#f53f85' : '#ffffff',
          color: cp.reached ? '#f53f85' : '#666666',
          weight: 2,
          fillOpacity: 1,
        })
          .bindTooltip(`${cp.status}: ${cp.label}`, { direction: 'top' })
          .addTo(group);
      });

      // Origin Atelier marker
      const originIcon = L.divIcon({
        className: 'mahyam-map-pin',
        html: `<div style="background:#000;color:#fff;padding:4px 8px;font-size:10px;font-weight:700;letter-spacing:0.06em;white-space:nowrap;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35);">ATELIER</div>`,
        iconSize: [64, 24],
        iconAnchor: [32, 12],
      });
      L.marker(originPt, { icon: originIcon })
        .bindPopup(`<strong>Origin</strong><br/>${origin?.label || 'MAHYAM Atelier, Mumbai'}`)
        .addTo(group);

      // Destination Customer marker
      const destIcon = L.divIcon({
        className: 'mahyam-map-pin',
        html: `<div style="background:#059669;color:#fff;padding:4px 8px;font-size:10px;font-weight:700;letter-spacing:0.06em;white-space:nowrap;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35);">DELIVERY</div>`,
        iconSize: [72, 24],
        iconAnchor: [36, 12],
      });
      L.marker(destPt, { icon: destIcon })
        .bindPopup(`<strong>Delivery Address</strong><br/>${destination?.label || ''}`)
        .addTo(group);

      // Live pulsing Courier GPS marker
      const liveIcon = L.divIcon({
        className: 'mahyam-live-courier',
        html: `
          <div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;">
            <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(245,63,133,0.35);animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>
            <span style="position:relative;width:24px;height:24px;border-radius:9999px;background:#f53f85;border:3px solid #fff;box-shadow:0 4px 14px rgba(245,63,133,0.65);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800;">●</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      L.marker(livePt, { icon: liveIcon, zIndexOffset: 1000 })
        .bindPopup(
          `<strong>${order.orderNumber} — ${order.orderStatus}</strong><br/>${
            live.address || live.hubName || 'Live Courier GPS'
          }<br/><small>Updated: ${new Date(live.updatedAt || Date.now()).toLocaleTimeString(
            'en-IN'
          )}</small>`
        )
        .addTo(group);

      // Fit bounds on first load of an order; smoothly pan on live updates
      if (fittedOrderRef.current !== order.orderNumber) {
        const bounds = L.latLngBounds([originPt, livePt, destPt]);
        map.fitBounds(bounds, { padding: [46, 46], maxZoom: 13 });
        fittedOrderRef.current = order.orderNumber;
      } else {
        map.panTo(livePt, { animate: true, duration: 0.8 });
      }
    }

    renderMap();

    return () => {
      cancelled = true;
    };
  }, [
    order?.orderNumber,
    order?.orderStatus,
    origin?.lat,
    origin?.lng,
    destination?.lat,
    destination?.lng,
    live?.lat,
    live?.lng,
    live?.address,
    live?.updatedAt,
    checkpoints,
  ]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative border border-[#eeeeee] overflow-hidden bg-[#f4f4f5]">
      {/* Live Telemetry Overlay */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2 bg-black/90 text-white px-3 py-1.5 text-xs font-semibold shadow-lg">
          <Radio
            className={`w-3.5 h-3.5 ${
              socketLive ? 'text-emerald-400 animate-pulse' : 'text-[#f53f85] animate-pulse'
            }`}
          />
          <span>{socketLive ? 'LIVE GPS • SOCKET.IO' : 'LIVE GPS TRACKING'}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-white/95 text-black border border-[#eeeeee] px-3 py-1.5 text-xs font-bold shadow">
            <Navigation className="w-3.5 h-3.5 text-[#f53f85]" />
            {order.orderStatus === 'Delivered'
              ? 'Arrived'
              : `${order.distanceRemainingKm ?? 0} km remaining`}
          </span>
          {live?.speedKmh > 0 && order.orderStatus !== 'Delivered' && (
            <span className="hidden sm:inline-flex items-center gap-1 bg-white/95 text-[#555555] border border-[#eeeeee] px-2.5 py-1.5 text-xs font-semibold shadow">
              {live.speedKmh} km/h
            </span>
          )}
        </div>
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-[320px] sm:h-[400px]" />

      {/* Current Hub Footer Strip */}
      <div className="bg-white border-t border-[#eeeeee] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2 font-semibold text-black">
          <MapPin className="w-4 h-4 text-[#f53f85] shrink-0" />
          Current Location:{' '}
          <span className="font-normal text-[#555555]">
            {live?.address || live?.hubName || 'MAHYAM Atelier, Mumbai'}
          </span>
        </span>
        <span className="text-[11px] text-[#777777]">
          Last GPS ping:{' '}
          {new Date(live?.updatedAt || order?.updatedAt || Date.now()).toLocaleTimeString('en-IN')}
        </span>
      </div>
    </div>
  );
}
