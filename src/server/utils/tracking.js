export const ORIGIN_HUB = {
  lat: 18.9281,
  lng: 72.8321,
  label: 'MAHYAM Atelier, Kala Ghoda, Mumbai',
};

const CITY_COORDS = {
  mumbai: { lat: 19.076, lng: 72.8777, hub: 'Mumbai Andheri Hub' },
  'new delhi': { lat: 28.6139, lng: 77.209, hub: 'New Delhi IGI Logistics Hub' },
  delhi: { lat: 28.6139, lng: 77.209, hub: 'Delhi NCR Sorting Hub' },
  bengaluru: { lat: 12.9716, lng: 77.5946, hub: 'Bengaluru Whitefield Hub' },
  bangalore: { lat: 12.9716, lng: 77.5946, hub: 'Bengaluru Whitefield Hub' },
  pune: { lat: 18.5204, lng: 73.8567, hub: 'Pune Chakan Express Hub' },
  hyderabad: { lat: 17.385, lng: 78.4867, hub: 'Hyderabad Shamshabad Hub' },
  chennai: { lat: 13.0827, lng: 80.2707, hub: 'Chennai Guindy Hub' },
  kolkata: { lat: 22.5726, lng: 88.3639, hub: 'Kolkata Dum Dum Hub' },
  ahmedabad: { lat: 23.0225, lng: 72.5714, hub: 'Ahmedabad Sarkhej Hub' },
  jaipur: { lat: 26.9124, lng: 75.7873, hub: 'Jaipur Sitapura Hub' },
  kochi: { lat: 9.9312, lng: 76.2673, hub: 'Kochi Edappally Hub' },
  surat: { lat: 21.1702, lng: 72.8311, hub: 'Surat Express Hub' },
  goa: { lat: 15.4909, lng: 73.8278, hub: 'Panaji Dispatch Hub' },
  chandigarh: { lat: 30.7333, lng: 76.7794, hub: 'Chandigarh Zirakpur Hub' },
  lucknow: { lat: 26.8467, lng: 80.9462, hub: 'Lucknow Amausi Hub' },
  indore: { lat: 22.7196, lng: 75.8577, hub: 'Indore Dewas Naka Hub' },
  coimbatore: { lat: 11.0168, lng: 76.9558, hub: 'Coimbatore Peelamedu Hub' },
};

const COURIER_ROSTER = [
  { name: 'Arjun Deshpande', phone: '+91 98204 71820', vehicle: 'MH-01-EV-4821 • Electric Van', partner: 'MAHYAM Express / BlueDart' },
  { name: 'Vikram Singh', phone: '+91 98114 50312', vehicle: 'DL-03-EV-7392 • Express Van', partner: 'MAHYAM Express / BlueDart' },
  { name: 'Karthik Rao', phone: '+91 98452 31904', vehicle: 'KA-01-EV-6104 • Priority Courier', partner: 'MAHYAM Express / Delhivery' },
  { name: 'Pranav Kulkarni', phone: '+91 98234 90811', vehicle: 'MH-12-EV-2190 • Express Van', partner: 'MAHYAM Express / BlueDart' },
];

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number'
  ) {
    return 0;
  }
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function resolveDestinationCoords(shippingAddress = {}) {
  const cityKey = String(shippingAddress.city || '').trim().toLowerCase();
  const match = CITY_COORDS[cityKey] || {
    lat: 19.076,
    lng: 72.8777,
    hub: `${shippingAddress.city || 'Regional'} Delivery Hub`,
  };
  const label = [shippingAddress.line1, shippingAddress.city, shippingAddress.state]
    .filter(Boolean)
    .join(', ');
  return {
    lat: match.lat,
    lng: match.lng,
    hub: match.hub,
    label: label || `${shippingAddress.city || 'Destination'}, India`,
  };
}

export function buildRouteCheckpoints(shippingAddress = {}, orderStatus = 'Confirmed') {
  const dest = resolveDestinationCoords(shippingAddress);
  const midLat = Number(((ORIGIN_HUB.lat + dest.lat) / 2).toFixed(4));
  const midLng = Number(((ORIGIN_HUB.lng + dest.lng) / 2).toFixed(4));
  const nearDestLat = Number((dest.lat + (ORIGIN_HUB.lat - dest.lat) * 0.08).toFixed(4));
  const nearDestLng = Number((dest.lng + (ORIGIN_HUB.lng - dest.lng) * 0.08).toFixed(4));

  const statusRank = {
    'Payment Pending': 0,
    Confirmed: 1,
    Processing: 2,
    Shipped: 3,
    'Out for Delivery': 4,
    Delivered: 5,
    Cancelled: 0,
  };
  const rank = statusRank[orderStatus] ?? 1;

  const checkpoints = [
    {
      lat: ORIGIN_HUB.lat,
      lng: ORIGIN_HUB.lng,
      label: 'MAHYAM Atelier, Kala Ghoda, Mumbai',
      status: 'Confirmed',
      reached: rank >= 1,
    },
    {
      lat: 19.0896,
      lng: 72.8656,
      label: 'Mumbai Air Cargo & Quality Hub',
      status: 'Processing',
      reached: rank >= 2,
    },
    {
      lat: midLat,
      lng: midLng,
      label: `In Transit towards ${shippingAddress.city || 'Destination'}`,
      status: 'Shipped',
      reached: rank >= 3,
    },
    {
      lat: nearDestLat,
      lng: nearDestLng,
      label: dest.hub,
      status: 'Out for Delivery',
      reached: rank >= 4,
    },
    {
      lat: dest.lat,
      lng: dest.lng,
      label: dest.label,
      status: 'Delivered',
      reached: rank >= 5,
    },
  ];

  const activeIdx = Math.max(0, Math.min(checkpoints.length - 1, rank - 1));
  const current = checkpoints[activeIdx];

  const etaMap = {
    'Payment Pending': 'Awaiting payment verification',
    Confirmed: 'Estimated delivery in 3–4 business days',
    Processing: 'Steaming & atelier packaging • 2–3 days left',
    Shipped: 'In express transit • Arriving in 1–2 days',
    'Out for Delivery': 'Arriving today within 45–90 mins',
    Delivered: 'Delivered to recipient',
    Cancelled: 'Order cancelled',
  };

  return {
    originLocation: ORIGIN_HUB,
    destinationLocation: { lat: dest.lat, lng: dest.lng, label: dest.label },
    routeCheckpoints: checkpoints,
    defaultLiveLocation: {
      lat: current.lat,
      lng: current.lng,
      address: current.label,
      hubName: current.status === 'Out for Delivery' ? dest.hub : current.label,
      speedKmh: orderStatus === 'Out for Delivery' ? 32 : orderStatus === 'Shipped' ? 68 : 0,
      updatedAt: new Date(),
    },
    etaText: etaMap[orderStatus] || 'Tracking active',
    progressPercent:
      orderStatus === 'Cancelled' ? 0 : Math.min(100, Math.max(10, Math.round((rank / 5) * 100))),
  };
}

export function pickCourierForOrder(orderNumber = '') {
  let hash = 0;
  for (let i = 0; i < orderNumber.length; i += 1) {
    hash = (hash * 31 + orderNumber.charCodeAt(i)) % 997;
  }
  return COURIER_ROSTER[hash % COURIER_ROSTER.length];
}

export function enrichOrderTracking(rawOrder) {
  if (!rawOrder) return null;
  const order = typeof rawOrder.toObject === 'function' ? rawOrder.toObject() : { ...rawOrder };
  const route = buildRouteCheckpoints(order.shippingAddress || {}, order.orderStatus);
  const courierBase = pickCourierForOrder(order.orderNumber || '');

  const originLocation =
    order.originLocation?.lat != null ? order.originLocation : route.originLocation;
  const destinationLocation =
    order.destinationLocation?.lat != null ? order.destinationLocation : route.destinationLocation;
  const liveLocation =
    order.liveLocation?.lat != null ? order.liveLocation : route.defaultLiveLocation;
  const routeCheckpoints =
    Array.isArray(order.routeCheckpoints) && order.routeCheckpoints.length > 0
      ? order.routeCheckpoints
      : route.routeCheckpoints;

  const courier = {
    name: order.courier?.name || courierBase.name,
    phone: order.courier?.phone || courierBase.phone,
    vehicle: order.courier?.vehicle || courierBase.vehicle,
    partner: order.courier?.partner || courierBase.partner,
    etaText: order.courier?.etaText || route.etaText,
  };

  const distanceRemainingKm =
    order.orderStatus === 'Delivered'
      ? 0
      : calculateDistanceKm(
          liveLocation.lat,
          liveLocation.lng,
          destinationLocation.lat,
          destinationLocation.lng
        );

  return {
    ...order,
    originLocation,
    destinationLocation,
    liveLocation,
    routeCheckpoints,
    courier,
    distanceRemainingKm,
    progressPercent: route.progressPercent,
  };
}
