import { NextResponse } from 'next/server';
import { ApiError, handleApiError } from '@/server/lib/api';

function cleanPin(val) {
  if (!val) return '';
  const digits = String(val).replace(/\s+/g, '').trim();
  return digits;
}

function buildDisplayName({ line1, city, state, postalCode }) {
  return [line1, city, state, postalCode].filter(Boolean).join(', ');
}

async function fetchFromNominatim(lat, lon) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}`;

  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en',
      'User-Agent': 'MAHYAM-Clothing-App/1.0 (Mahyamclothing@gmail.com)',
    },
    signal: AbortSignal.timeout(6000),
    cache: 'no-store',
  });

  if (!res.ok) return null;
  const geo = await res.json();
  const addr = geo?.address;
  if (!addr) return null;

  const primaryParts = [
    addr.house_number,
    addr.building || addr.amenity || addr.shop,
    addr.road || addr.pedestrian || addr.footway,
    addr.neighbourhood || addr.residential || addr.quarter,
  ].filter(Boolean);

  const suburb = addr.suburb || addr.city_district || addr.hamlet || '';
  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.municipality ||
    addr.state_district ||
    addr.county ||
    '';
  const state = addr.state || '';
  const postalCode = cleanPin(addr.postcode);
  const country = addr.country || 'India';

  let line1 = primaryParts.join(', ');
  let line2 = '';
  if (!line1 && suburb) {
    line1 = suburb;
  } else if (suburb && !line1.toLowerCase().includes(suburb.toLowerCase())) {
    line2 = suburb;
  }
  if (!line1 && geo.display_name) {
    line1 = String(geo.display_name)
      .split(',')
      .slice(0, 2)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
  }

  return {
    latitude: lat,
    longitude: lon,
    line1,
    line2,
    city,
    state,
    postalCode,
    country,
    displayName: buildDisplayName({ line1: line1 || suburb, city, state, postalCode }),
    provider: 'nominatim',
  };
}

async function fetchFromBigDataCloud(lat, lon) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=en`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000),
    cache: 'no-store',
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data) return null;

  const locality = data.locality || '';
  const city = data.city || data.locality || '';
  const state = data.principalSubdivision || '';
  const postalCode = cleanPin(data.postcode);
  const country = data.countryName || 'India';
  const line1 = locality && locality !== city ? locality : city;

  if (!line1 && !city && !state) return null;

  return {
    latitude: lat,
    longitude: lon,
    line1,
    line2: '',
    city,
    state,
    postalCode,
    country,
    displayName: buildDisplayName({ line1, city, state, postalCode }),
    provider: 'bigdatacloud',
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = Number(searchParams.get('lat'));
    const lon = Number(searchParams.get('lon'));

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      throw new ApiError('Valid latitude and longitude are required.', 400);
    }

    let resolved = null;
    try {
      resolved = await fetchFromNominatim(lat, lon);
    } catch {
      resolved = null;
    }

    if (!resolved || (!resolved.city && !resolved.line1)) {
      try {
        const fallback = await fetchFromBigDataCloud(lat, lon);
        if (fallback) {
          resolved = resolved
            ? {
                ...fallback,
                line1: resolved.line1 || fallback.line1,
                line2: resolved.line2 || fallback.line2,
                city: resolved.city || fallback.city,
                state: resolved.state || fallback.state,
                postalCode: resolved.postalCode || fallback.postalCode,
                displayName:
                  resolved.displayName || fallback.displayName,
              }
            : fallback;
        }
      } catch {
        // Keep whatever we have
      }
    }

    if (!resolved) {
      throw new ApiError(
        'Could not look up your street address right now. Please enter your address manually.',
        502
      );
    }

    return NextResponse.json({ address: resolved });
  } catch (err) {
    return handleApiError(err);
  }
}
