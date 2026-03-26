const API_BASES = ["http://127.0.0.1:9000", "http://127.0.0.1:8000"];

async function apiRequest(path, payload) {
    let lastError = null;

    for (const base of API_BASES) {
        try {
            const response = await fetch(`${base}${path}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const isJson = (response.headers.get("content-type") || "").includes("application/json");
            const data = isJson ? await response.json() : null;

            if (!response.ok) {
                const msg = data?.detail || data?.message || `HTTP ${response.status}`;
                throw new Error(msg);
            }

            return data;
        } catch (error) {
            lastError = error;
        }
    }

    throw new Error(lastError?.message || "Unable to connect to API.");
}

async function authenticatedRequest(path, method = "GET", body = null, isFormData = false) {
    const token = localStorage.getItem("auth_token");
    if (!token) {
        throw new Error("Authentication required. Please login again.");
    }

    let lastError = null;
    for (const base of API_BASES) {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            if (!isFormData) {
                headers["Content-Type"] = "application/json";
            }

            console.log(`Making request to ${base}${path} with method ${method}`);
            
            const response = await fetch(`${base}${path}`, {
                method,
                headers,
                body: body ? (isFormData ? body : JSON.stringify(body)) : null,
            });

            const isJson = (response.headers.get("content-type") || "").includes("application/json");
            const data = isJson ? await response.json() : null;
            
            if (!response.ok) {
                console.error(`API Error ${response.status}:`, data);
                // If 401, redirect to login
                if (response.status === 401) {
                    clearSession();
                    window.location.href = "login.html";
                    throw new Error("Session expired. Redirecting to login...");
                }
                const msg = data?.detail || data?.message || `HTTP ${response.status}`;
                throw new Error(msg);
            }
            return data;
        } catch (error) {
            console.error(`Request error for ${base}${path}:`, error);
            lastError = error;
        }
    }

    throw new Error(lastError?.message || "Unable to connect to API.");
}

function setSession(authData) {
    localStorage.setItem("auth_token", authData.access_token);
    localStorage.setItem("auth_role", authData.role);
    localStorage.setItem("auth_name", authData.name || "");
}

function clearSession() {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_role");
    localStorage.removeItem("auth_name");
}

function redirectByRole(role) {
    if (role === "candidate") {
        window.location.href = "candidate-dashboard.html";
        return;
    }

    if (role === "recruiter") {
        window.location.href = "recruiter-dashboard.html";
        return;
    }

    clearSession();
    window.location.href = "login.html";
}

function requireRole(expectedRole) {
    const token = localStorage.getItem("auth_token");
    const role = localStorage.getItem("auth_role");
    if (!token || !role) {
        window.location.href = "login.html";
        return false;
    }

    if (role !== expectedRole) {
        redirectByRole(role);
        return false;
    }

    return true;
}
