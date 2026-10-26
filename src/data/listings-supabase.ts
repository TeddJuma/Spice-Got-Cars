import { createServerClient } from "../lib/supabase-server";
import { type Car, SAMPLE_CARS } from "./listings";

/**
 * Keep the public listing payload deliberately narrow and load related rows in
 * the same PostgREST request. The previous implementation selected every
 * listing column and then issued two extra requests per listing.
 */
export const PUBLIC_LISTING_SELECT = `
  id,
  make,
  model,
  trim,
  year,
  price_kes,
  negotiable,
  mileage_km,
  transmission,
  fuel_type,
  engine_size,
  body_type,
  condition,
  description,
  status,
  logbook_verified,
  listed_at,
  location,
  location_pin,
  is_auction,
  auction_ends_at,
  starting_bid_kes,
  current_bid_kes,
  bid_count,
  highest_bidder,
  agents(name, phone),
  listing_photos(storage_path, sort_order),
  auction_windows(id, starts_at, ends_at)
`;

export function mapListingRow(row: any): Car {
  const agent = Array.isArray(row.agents) ? row.agents[0] : row.agents;
  const photos = Array.isArray(row.listing_photos) ? row.listing_photos : [];
  const windows = Array.isArray(row.auction_windows) ? row.auction_windows : [];

  return {
    id: row.id,
    make: row.make,
    model: row.model,
    trim: row.trim || undefined,
    year: row.year,
    priceKes: row.price_kes,
    negotiable: row.negotiable,
    mileageKm: row.mileage_km,
    transmission: row.transmission as Car["transmission"],
    fuelType: row.fuel_type as Car["fuelType"],
    engineSize: row.engine_size,
    bodyType: row.body_type as Car["bodyType"],
    condition: row.condition as Car["condition"],
    photos: photos
      .slice()
      .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((photo: any) => photo.storage_path),
    description: row.description,
    status: row.status as Car["status"],
    logbookVerified: row.logbook_verified,
    listedAt: row.listed_at,
    location: row.location || undefined,
    locationPin: row.location_pin || undefined,
    isAuction: row.is_auction,
    auctionEndsAt: row.auction_ends_at,
    startingBidKes: row.starting_bid_kes,
    currentBidKes: row.current_bid_kes,
    bidCount: row.bid_count,
    highestBidder: row.highest_bidder,
    auctionWindows: windows.map((window: any) => ({
      id: window.id,
      startsAt: window.starts_at,
      endsAt: window.ends_at,
    })),
    agentName: agent?.name ?? undefined,
    agentPhone: agent?.phone ?? undefined,
  };
}

export function getFilterOptions(listings: Car[]) {
  return {
    makes: [...new Set(listings.map((listing) => listing.make).filter(Boolean))].sort(),
    models: [...new Set(listings.map((listing) => listing.model).filter(Boolean))].sort(),
    locations: [...new Set(listings.map((listing) => listing.location).filter(Boolean))].sort(),
  };
}

function getFallbackFilterOptions() {
  return getFilterOptions(SAMPLE_CARS);
}

async function withTimeout<T>(promise: Promise<T>, ms = 12000): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Request timed out")), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

/**
 * Fetch listings and their related photos/windows in one PostgREST request.
 * The optional limit is used by the homepage and chat assistant so they do
 * not transfer the entire inventory just to show a small recent subset.
 */
export async function fetchListings(
  includeAuctions = true,
  limit?: number,
  onlyAuctions = false,
): Promise<Car[]> {
  try {
    const supabase = createServerClient();
    if (!supabase) {
      const fallback = onlyAuctions
        ? SAMPLE_CARS.filter((car) => car.isAuction)
        : includeAuctions
          ? SAMPLE_CARS
          : SAMPLE_CARS.filter((car) => !car.isAuction);
      return limit ? fallback.slice(0, limit) : fallback;
    }

    let query = supabase
      .from("listings")
      .select(PUBLIC_LISTING_SELECT)
      .order("listed_at", { ascending: false });
    if (onlyAuctions) query = query.eq("is_auction", true);
    else if (!includeAuctions) query = query.eq("is_auction", false);
    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      const fallback = onlyAuctions
        ? SAMPLE_CARS.filter((car) => car.isAuction)
        : includeAuctions
          ? SAMPLE_CARS
          : SAMPLE_CARS.filter((car) => !car.isAuction);
      return limit ? fallback.slice(0, limit) : fallback;
    }

    return data.map(mapListingRow);
  } catch (err) {
    console.error("Failed to fetch listings from Supabase, using fallback:", err);
    const fallback = onlyAuctions
      ? SAMPLE_CARS.filter((car) => car.isAuction)
      : includeAuctions
        ? SAMPLE_CARS
        : SAMPLE_CARS.filter((car) => !car.isAuction);
    return limit ? fallback.slice(0, limit) : fallback;
  }
}

/**
 * Kept for callers outside the public route loaders. Public loaders now derive
 * these values from the already-fetched listings to avoid a duplicate scan.
 */
export async function fetchFilterOptions() {
  try {
    const supabase = createServerClient();
    if (!supabase) return getFallbackFilterOptions();

    const { data, error } = await supabase
      .from("listings")
      .select("make, model, location")
      .limit(500);
    if (error || !data || data.length === 0) return getFallbackFilterOptions();

    return getFilterOptions(
      data.map((listing: any) => ({
        make: listing.make,
        model: listing.model,
        location: listing.location,
      })) as Car[],
    );
  } catch (err) {
    console.error("Failed to fetch filter options, using fallback:", err);
    return getFallbackFilterOptions();
  }
}

export async function fetchListingById(id: string): Promise<Car | null> {
  try {
    const supabase = createServerClient();
    if (!supabase) return SAMPLE_CARS.find((car) => car.id === id) || null;

    const { data, error } = await withTimeout(
      supabase.from("listings").select(PUBLIC_LISTING_SELECT).eq("id", id).single(),
    );
    if (error || !data) return SAMPLE_CARS.find((car) => car.id === id) || null;

    return mapListingRow(data);
  } catch (err) {
    console.error("Failed to fetch listing from Supabase:", err);
    return null;
  }
}
