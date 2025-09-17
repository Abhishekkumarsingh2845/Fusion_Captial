import { getItem, setItem } from '../storage/asyncStorage';
import {
  fetchAllLaunches,
  fetchAllRockets,
  fetchLaunchById,
  fetchLaunchpadById,
  fetchRocketById,
} from '../api/spacexApi';
import {
  LaunchDetail,
  LaunchListItem,
  LaunchRaw,
  Launchpad,
  Rocket,
} from '../../domain/types';

const STORAGE_KEYS = {
  launches: 'CACHED_LAUNCHES_V1',
  rockets: 'CACHED_ROCKETS_V1',
  favorites: 'FAVORITE_LAUNCH_IDS_V1',
} as const;

function mapStatus(launch: LaunchRaw): 'success' | 'failed' | 'upcoming' {
  if (launch.upcoming) return 'upcoming';
  if (launch.success === true) return 'success';
  return 'failed';
}

function toListItem(
  launch: LaunchRaw,
  rocketName: string | null,
): LaunchListItem {
  return {
    id: launch.id,
    missionName: launch.name,
    launchDateUtc: launch.date_utc,
    rocketId: launch.rocket,
    rocketName,
    status: mapStatus(launch),
    missionPatchSmall: launch.links?.patch?.small ?? null,
  };
}

export async function loadFavorites(): Promise<Set<string>> {
  const ids = (await getItem<string[]>(STORAGE_KEYS.favorites)) ?? [];
  return new Set(ids);
}

export async function toggleFavorite(id: string): Promise<Set<string>> {
  const current = await loadFavorites();
  if (current.has(id)) {
    current.delete(id);
  } else {
    current.add(id);
  }
  await setItem(STORAGE_KEYS.favorites, Array.from(current));
  return current;
}

export async function loadCachedLaunchList(): Promise<LaunchListItem[] | null> {
  return await getItem<LaunchListItem[]>(STORAGE_KEYS.launches);
}

export async function saveCachedLaunchList(
  launches: LaunchListItem[],
): Promise<void> {
  await setItem(STORAGE_KEYS.launches, launches);
}

export async function loadCachedRockets(): Promise<Record<
  string,
  Rocket
> | null> {
  return await getItem<Record<string, Rocket>>(STORAGE_KEYS.rockets);
}

export async function saveCachedRockets(
  rockets: Record<string, Rocket>,
): Promise<void> {
  await setItem(STORAGE_KEYS.rockets, rockets);
}

export async function refreshLaunches(): Promise<LaunchListItem[]> {
  const [launches, rockets] = await Promise.all([
    fetchAllLaunches(),
    fetchAllRockets(),
  ]);
  const rocketMap: Record<string, Rocket> = {};
  rockets.forEach(r => {
    rocketMap[r.id] = r;
  });

  const list: LaunchListItem[] = launches
    .sort(
      (a, b) => new Date(b.date_utc).getTime() - new Date(a.date_utc).getTime(),
    )
    .map(l =>
      toListItem(l, l.rocket ? rocketMap[l.rocket]?.name ?? null : null),
    );

  await Promise.all([saveCachedRockets(rocketMap), saveCachedLaunchList(list)]);

  return list;
}

export async function getLaunchesOfflineFirst(): Promise<{
  cached: LaunchListItem[] | null;
  fresh: Promise<LaunchListItem[]>;
}> {
  const cached = await loadCachedLaunchList();
  const fresh = refreshLaunches();
  return { cached, fresh };
}

async function buildCachedLaunchDetail(
  id: string,
): Promise<LaunchDetail | null> {
  const [cachedList, rocketMap] = await Promise.all([
    loadCachedLaunchList(),
    loadCachedRockets(),
  ]);
  const item = cachedList?.find(l => l.id === id) ?? null;
  if (!item) return null;
  const rocket =
    item.rocketId && rocketMap ? rocketMap[item.rocketId] ?? null : null;

  return {
    id,
    missionName: item.missionName,
    launchDateUtc: item.launchDateUtc,
    status: item.status,
    missionPatchLarge: item.missionPatchSmall ?? null,
    missionDetails: null,
    rocket,
    launchpad: null,
    links: {
      patch: {
        small: item.missionPatchSmall ?? null,
        large: item.missionPatchSmall ?? null,
      },
    },
  };
}

export async function getLaunchDetail(id: string): Promise<LaunchDetail> {
  try {
    const launch = await fetchLaunchById(id);

    let rocket: Rocket | null = null;
    if (launch.rocket) {
      try {
        rocket = await fetchRocketById(launch.rocket);
      } catch {}
    }

    let launchpad: Launchpad | null = null;
    if (launch.launchpad) {
      try {
        launchpad = await fetchLaunchpadById(launch.launchpad);
      } catch {}
    }

    return {
      id: launch.id,
      missionName: launch.name,
      launchDateUtc: launch.date_utc,
      status: mapStatus(launch),
      missionPatchLarge: launch.links?.patch?.large ?? null,
      missionDetails: launch.details ?? null,
      rocket,
      launchpad,
      links: launch.links,
    };
  } catch (e) {
    const fallback = await buildCachedLaunchDetail(id);
    if (fallback) return fallback;
    // Last resort if nothing cached
    return {
      id,
      missionName: 'Unknown mission',
      launchDateUtc: new Date(0).toISOString(),
      status: 'upcoming',
      missionPatchLarge: null,
      missionDetails: null,
      rocket: null,
      launchpad: null,
      links: { patch: { small: null, large: null } },
    };
  }
}

export async function getLaunchDetailOfflineFirst(id: string): Promise<{
  cached: LaunchDetail | null;
  fresh: Promise<LaunchDetail>;
}> {
  const cached = await buildCachedLaunchDetail(id);
  const fresh = getLaunchDetail(id);
  return { cached, fresh };
}
