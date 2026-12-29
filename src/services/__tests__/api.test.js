import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AxiosError } from 'axios';

const toastError = vi.fn();
vi.mock('react-hot-toast', () => ({ default: { error: (...a) => toastError(...a) } }));
vi.mock('../../config/api', () => ({ default: 'http://api.test' }));

const firebaseUser = { current: null };
vi.mock('../../utils/firebase', () => ({
    getFirebase: async () => ({ auth: { currentUser: firebaseUser.current } }),
}));

// Fake transport: `routes` maps "METHOD url" to a handler returning
// { status, data } (status >= 400 rejects like axios does).
let routes;
let calls;
function adapter(config) {
    const key = `${config.method.toUpperCase()} ${config.url}`;
    calls.push({ key, config });
    const handler = routes[key];
    const { status, data } = handler ? handler(config) : { status: 404, data: {} };
    const response = { data, status, statusText: String(status), headers: {}, config };
    if (status >= 400) {
        return Promise.reject(new AxiosError(`HTTP ${status}`, 'ERR_BAD_RESPONSE', config, null, response));
    }
    return Promise.resolve(response);
}
const count = (key) => calls.filter((c) => c.key === key).length;

let api;
beforeEach(async () => {
    vi.resetModules();
    routes = {};
    calls = [];
    toastError.mockReset();
    firebaseUser.current = null;
    localStorage.clear();
    document.cookie = 'csrf-token=; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    ({ default: api } = await import('../api'));
    api.defaults.adapter = adapter;
});

afterEach(() => {
    vi.useRealTimers();
});

describe('api request interceptor', () => {
    it('sends the CSRF token from the cookie on mutating requests only', async () => {
        document.cookie = 'csrf-token=abc%20123';
        routes['POST /api/x'] = () => ({ status: 200, data: {} });
        routes['GET /api/x'] = () => ({ status: 200, data: {} });

        await api.post('/api/x', {});
        await api.get('/api/x');

        expect(calls[0].config.headers.get('X-CSRF-Token')).toBe('abc 123');
        expect(calls[1].config.headers.get('X-CSRF-Token')).toBeUndefined();
    });

    it('forwards the selected organisation id', async () => {
        localStorage.setItem('x-org-id', 'org-42');
        routes['GET /api/x'] = () => ({ status: 200, data: {} });
        await api.get('/api/x');
        expect(calls[0].config.headers.get('x-org-id')).toBe('org-42');
    });

    it('never turns a localStorage "token" into a bearer header', async () => {
        localStorage.setItem('token', 'planted');
        routes['GET /api/x'] = () => ({ status: 200, data: {} });
        await api.get('/api/x');
        expect(calls[0].config.headers.get('Authorization')).toBeUndefined();
    });
});

describe('api response interceptor', () => {
    it('refreshes once on 401 and replays the original request', async () => {
        let n = 0;
        routes['GET /api/me'] = () => (n++ === 0 ? { status: 401, data: {} } : { status: 200, data: { ok: true } });
        routes['POST /api/auth/refresh'] = () => ({ status: 200, data: {} });

        const res = await api.get('/api/me');

        expect(res.data).toEqual({ ok: true });
        expect(count('POST /api/auth/refresh')).toBe(1);
        expect(count('GET /api/me')).toBe(2);
        expect(toastError).not.toHaveBeenCalled();
    });

    it('queues concurrent 401s behind a single refresh', async () => {
        const seen = { a: 0, b: 0 };
        routes['GET /api/a'] = () => (seen.a++ === 0 ? { status: 401, data: {} } : { status: 200, data: 'a' });
        routes['GET /api/b'] = () => (seen.b++ === 0 ? { status: 401, data: {} } : { status: 200, data: 'b' });
        let releaseRefresh;
        const refreshGate = new Promise((r) => { releaseRefresh = r; });
        routes['POST /api/auth/refresh'] = () => ({ status: 200, data: {} });
        const original = api.defaults.adapter;
        api.defaults.adapter = async (config) => {
            if (config.url === '/api/auth/refresh') await refreshGate;
            return original(config);
        };

        const pa = api.get('/api/a');
        const pb = api.get('/api/b');
        await new Promise((r) => setTimeout(r, 0));
        releaseRefresh();
        const [ra, rb] = await Promise.all([pa, pb]);

        expect(ra.data).toBe('a');
        expect(rb.data).toBe('b');
        expect(count('POST /api/auth/refresh')).toBe(1);
    });

    it('falls back to Firebase re-auth when the refresh fails', async () => {
        let n = 0;
        routes['GET /api/me'] = () => (n++ === 0 ? { status: 401, data: {} } : { status: 200, data: 'me' });
        routes['POST /api/auth/refresh'] = () => ({ status: 401, data: {} });
        routes['POST /api/auth/jwt'] = () => ({ status: 200, data: {} });
        firebaseUser.current = { email: 'student@example.com', getIdToken: vi.fn(async () => 'id-token') };

        const res = await api.get('/api/me');

        expect(res.data).toBe('me');
        expect(firebaseUser.current.getIdToken).toHaveBeenCalledWith(true);
        const jwtCall = calls.find((c) => c.key === 'POST /api/auth/jwt');
        expect(JSON.parse(jwtCall.config.data)).toEqual({ email: 'student@example.com', idToken: 'id-token' });
    });

    it('marks the session dead and redirects once when refresh and re-auth both fail', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout'] });
        routes['GET /api/me'] = () => ({ status: 401, data: {} });
        routes['POST /api/auth/refresh'] = () => ({ status: 401, data: {} });

        await expect(api.get('/api/me')).rejects.toBeInstanceOf(AxiosError);
        // Later requests short-circuit without hitting the network.
        await expect(api.get('/api/other')).rejects.toMatchObject({ __sessionDead: true });

        expect(count('POST /api/auth/refresh')).toBe(1);
        expect(count('GET /api/other')).toBe(0);
        const sessionToasts = toastError.mock.calls.filter(([msg]) => /session expired/i.test(msg));
        expect(sessionToasts).toHaveLength(1);
    });

    it('resetSession() clears the dead-session latch', async () => {
        vi.useFakeTimers({ toFake: ['setTimeout'] });
        routes['GET /api/me'] = () => ({ status: 401, data: {} });
        routes['POST /api/auth/refresh'] = () => ({ status: 401, data: {} });
        await expect(api.get('/api/me')).rejects.toBeTruthy();

        const { resetSession } = await import('../api');
        resetSession();
        routes['GET /api/ok'] = () => ({ status: 200, data: 'ok' });
        await expect(api.get('/api/ok')).resolves.toMatchObject({ data: 'ok' });
    });

    it('shows the server message on 429 and a permission message on 403', async () => {
        routes['GET /api/busy'] = () => ({ status: 429, data: { error: 'Slow down' } });
        routes['GET /api/admin'] = () => ({ status: 403, data: {} });

        await expect(api.get('/api/busy')).rejects.toBeTruthy();
        await expect(api.get('/api/admin')).rejects.toBeTruthy();

        expect(toastError).toHaveBeenCalledWith('Slow down', { duration: 4000 });
        expect(toastError).toHaveBeenCalledWith('You do not have permission to perform this action.');
        expect(count('POST /api/auth/refresh')).toBe(0);
    });
});
