import { createContext, useContext, useLayoutEffect, useMemo, useRef } from 'react';
import useSessionManager from '../hooks/useSessionManager';
import useAuthActionsHook from '../hooks/useAuthActions';
import { AuthUserContext, AuthActionsContext } from './AuthSplitContexts';

// Legacy context — kept for backward compatibility. New code should use
// useAuthUser() or useAuthActions() instead.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

/**
 * Read-only hook — returns user state only. Preferred for components that
 * only read auth data (avoids re-renders from mutation functions).
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuthUser = () => {
    const ctx = useContext(AuthUserContext);
    if (!ctx) throw new Error("useAuthUser must be used within AuthProvider.");
    return ctx;
};

/**
 * Write-only hook — returns mutation functions only. Preferred for components
 * that only perform auth actions (avoids re-renders from state changes).
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuthActions = () => {
    const ctx = useContext(AuthActionsContext);
    if (!ctx) throw new Error("useAuthActions must be used within AuthProvider.");
    return ctx;
};

/**
 * Backward-compatible hook — returns everything. Existing components can
 * continue using this without changes. New code should prefer useAuthUser()
 * or useAuthActions() for better performance.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const authContext = useContext(AuthContext);
    if (!authContext) {
        throw new Error(
            "You must wrap your application with AuthProvider to use useAuth."
        )
    }
    return authContext;
};

export const AuthProvider = ({ children }) => {
    const session = useSessionManager();
    const actions = useAuthActionsHook(session);

    // useAuthActions() recreates its functions on every render, which would
    // defeat memoization of the context values. Expose wrappers with a stable
    // identity that always call the latest implementation instead.
    const actionsRef = useRef(actions);
    useLayoutEffect(() => {
        actionsRef.current = actions;
    });
    const stableActions = useMemo(() => ({
        register: (...args) => actionsRef.current.register(...args),
        login: (...args) => actionsRef.current.login(...args),
        loginAdmin: (...args) => actionsRef.current.loginAdmin(...args),
        googleLogin: (...args) => actionsRef.current.googleLogin(...args),
        googleRegister: (...args) => actionsRef.current.googleRegister(...args),
        logout: (...args) => actionsRef.current.logout(...args),
        resetPassword: (...args) => actionsRef.current.resetPassword(...args),
        verifyResetCode: (...args) => actionsRef.current.verifyResetCode(...args),
        confirmReset: (...args) => actionsRef.current.confirmReset(...args),
        changePassword: (...args) => actionsRef.current.changePassword(...args),
        updateUserProfile: (...args) => actionsRef.current.updateUserProfile(...args),
    }), []);

    const {
        user, dbUser, userRole, myOrgs, orgContext, orgMember, orgRole,
        switchOrg, hasPermission, loading, configError, dbUserError, retryDbUser,
        refreshUserFromDB, checkUserExists,
    } = session;

    // Read-only values — only change when auth state changes, not on mutations
    const userValue = useMemo(() => ({
        user,
        dbUser,
        userRole,
        myOrgs,
        orgContext,
        orgMember,
        orgRole,
        switchOrg,
        hasPermission,
        loading,
        configError,
        dbUserError,
        retryDbUser,
    }), [
        user, dbUser, userRole, myOrgs, orgContext, orgMember, orgRole,
        switchOrg, hasPermission, loading, configError, dbUserError, retryDbUser,
    ]);

    // Write-only values — stable unless the session's callbacks change
    const actionsValue = useMemo(() => ({
        ...stableActions,
        refreshUserFromDB,
        checkUserExists,
    }), [stableActions, refreshUserFromDB, checkUserExists]);

    // Legacy combined value — kept for backward compatibility
    const legacyValue = useMemo(
        () => ({ ...userValue, ...actionsValue }),
        [userValue, actionsValue]
    );

    return (
        <AuthUserContext.Provider value={userValue}>
            <AuthActionsContext.Provider value={actionsValue}>
                <AuthContext.Provider value={legacyValue}>
                    {children}
                </AuthContext.Provider>
            </AuthActionsContext.Provider>
        </AuthUserContext.Provider>
    );
};
