import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { useState } from 'react';

// Stable session callbacks, like the useCallback-wrapped ones in useSessionManager.
const sessionCallbacks = {
    switchOrg: vi.fn(),
    hasPermission: vi.fn(),
    retryDbUser: vi.fn(),
    refreshUserFromDB: vi.fn(),
    checkUserExists: vi.fn(),
};
let sessionState;

vi.mock('../../hooks/useSessionManager', () => ({
    default: () => ({ ...sessionState, ...sessionCallbacks }),
}));

// useAuthActions returns fresh functions on every call, as the real hook does.
const loginImpls = [];
vi.mock('../../hooks/useAuthActions', () => ({
    default: () => {
        const login = vi.fn((...args) => args);
        loginImpls.push(login);
        return {
            register: vi.fn(), login, loginAdmin: vi.fn(), googleLogin: vi.fn(),
            googleRegister: vi.fn(), logout: vi.fn(), resetPassword: vi.fn(),
            verifyResetCode: vi.fn(), confirmReset: vi.fn(), changePassword: vi.fn(),
            updateUserProfile: vi.fn(),
        };
    },
}));

import { AuthProvider, useAuth, useAuthUser, useAuthActions } from '../AuthContext';

function setup() {
    const seen = { user: [], actions: [], legacy: [] };
    let bump;
    function Probe() {
        seen.user.push(useAuthUser());
        seen.actions.push(useAuthActions());
        seen.legacy.push(useAuth());
        return null;
    }
    function Harness() {
        const [, setN] = useState(0);
        bump = () => setN((n) => n + 1);
        return <AuthProvider><Probe /></AuthProvider>;
    }
    render(<Harness />);
    return { seen, rerender: () => act(() => bump()) };
}

describe('AuthProvider context values', () => {
    beforeEach(() => {
        loginImpls.length = 0;
        sessionState = {
            user: { uid: 'u1' }, dbUser: null, userRole: 'student', myOrgs: [],
            orgContext: null, orgMember: null, orgRole: null, loading: false,
            configError: null, dbUserError: null,
        };
    });

    it('keeps all three context values referentially stable when auth state is unchanged', () => {
        const { seen, rerender } = setup();
        rerender();
        const last = seen.user.length - 1;
        expect(last).toBeGreaterThan(0);
        expect(seen.user[last]).toBe(seen.user[0]);
        expect(seen.actions[last]).toBe(seen.actions[0]);
        expect(seen.legacy[last]).toBe(seen.legacy[0]);
    });

    it('produces a new user value when auth state changes, but keeps actions stable', () => {
        const { seen, rerender } = setup();
        sessionState = { ...sessionState, loading: true };
        rerender();
        const last = seen.user.length - 1;
        expect(seen.user[last]).not.toBe(seen.user[0]);
        expect(seen.user[last].loading).toBe(true);
        expect(seen.actions[last]).toBe(seen.actions[0]);
        expect(seen.legacy[last].loading).toBe(true);
    });

    it('stable action wrappers call the latest implementation with all arguments', () => {
        const { seen, rerender } = setup();
        const firstLogin = seen.actions[0].login;
        rerender();
        const result = firstLogin('a@example.com', 'pw');
        const latest = loginImpls[loginImpls.length - 1];
        expect(latest).toHaveBeenCalledWith('a@example.com', 'pw');
        expect(result).toEqual(['a@example.com', 'pw']);
        expect(seen.actions[0].refreshUserFromDB).toBe(sessionCallbacks.refreshUserFromDB);
    });

    it('exposes the same keys as before memoization', () => {
        const { seen } = setup();
        expect(Object.keys(seen.legacy[0]).sort()).toEqual([
            'changePassword', 'checkUserExists', 'configError', 'confirmReset', 'dbUser',
            'dbUserError', 'googleLogin', 'googleRegister', 'hasPermission', 'loading',
            'login', 'loginAdmin', 'logout', 'myOrgs', 'orgContext', 'orgMember', 'orgRole',
            'refreshUserFromDB', 'register', 'resetPassword', 'retryDbUser', 'switchOrg',
            'updateUserProfile', 'user', 'userRole', 'verifyResetCode',
        ]);
    });
});
