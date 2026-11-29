const AUTH_SESSION_KEY = 'tb_berkah_jaya_admin_session';

// GANTI USERNAME & PASSWORD ADMIN DI SINI
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: '123'
};

export const AuthManager = {
    login(username, password) {
        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
            return true;
        }
        return false;
    },

    logout() {
        sessionStorage.removeItem(AUTH_SESSION_KEY);
    },

    isLoggedIn() {
        return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    }
};