import axios from 'axios';

// Launch Library 2 (The Space Devs). Anonymous access is limited to ~15 requests/hour,
// so results are normalized and cached in localStorage.
const api = axios.create({
    baseURL: 'https://ll.thespacedevs.com/2.3.0/'
});

const SPACEX_PROVIDER_ID = 121;
const PAGE_SIZE = 50;
const CACHE_TTL_MS = 60 * 60 * 1000;
// LL2 launch status ids for launches that have already flown: Success, Failure, Partial Failure.
const COMPLETED_STATUS_IDS = [3, 4, 7];

// Reduce an LL2 launch to the fields the UI needs.
const normalizeLaunch = (launch) => ({
    id: launch.id,
    missionName: launch.mission?.name ?? launch.name,
    launchSite: launch.pad?.name ?? '',
    launchDate: launch.net,
    rocketName: launch.rocket?.configuration?.name ?? '',
    missionPatch: launch.mission_patches?.[0]?.image_url ?? null,
    link: launch.info_urls?.[0]?.url ?? launch.vid_urls?.[0]?.url ?? null
});

const readCache = (key) => {
    try {
        const cached = JSON.parse(localStorage.getItem(key));
        if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
            return cached.data;
        }
    } catch {
        // Ignore malformed cache entries.
    }
    return null;
};

const writeCache = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify({time: Date.now(), data}));
    } catch {
        // Storage full or unavailable; caching is best-effort.
    }
};

const fetchLaunches = async (endpoint, keep = () => true) => {
    const cacheKey = `ll2:${endpoint}`;
    const cached = readCache(cacheKey);
    if (cached) {
        return cached;
    }

    const response = await api.get(`launches/${endpoint}/`, {
        params: {lsp__id: SPACEX_PROVIDER_ID, limit: PAGE_SIZE, mode: 'detailed'}
    });
    const launches = response.data.results.filter(keep).map(normalizeLaunch);
    writeCache(cacheKey, launches);
    return launches;
};

// Most recent first.
export const fetchPastLaunches = () => fetchLaunches('previous');

// Soonest first. LL2's upcoming list keeps launches for a while after liftoff, so drop those.
export const fetchUpcomingLaunches = () =>
    fetchLaunches('upcoming', (launch) => !COMPLETED_STATUS_IDS.includes(launch.status?.id));
