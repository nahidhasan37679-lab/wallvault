/**
 * WallVault — Production Supabase Cloud Database & Server Auth Integration
 * Uses cryptographically signed JWT tokens & Row-Level Security (RLS).
 * Zero hardcoded passwords on the client side.
 */

const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL"; // e.g. "https://xyzcompany.supabase.co"
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";

let supabaseClient = null;

function initSupabase() {
    if (typeof supabase !== 'undefined' && SUPABASE_URL !== "YOUR_SUPABASE_PROJECT_URL") {
        try {
            supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log("☁️ Supabase Cloud Security Engine Initialized!");
            return true;
        } catch (e) {
            console.warn("Supabase initialization error:", e);
        }
    }
    return false;
}

/**
 * Real Server-Side Admin Email & Password Authentication
 */
async function adminCloudSignIn(email, password) {
    if (!supabaseClient) return { success: false, error: "Cloud backend not configured yet." };
    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });
        if (error) throw error;
        return { success: true, user: data.user, session: data.session };
    } catch (err) {
        return { success: false, error: err.message || "Invalid credentials." };
    }
}

/**
 * Sign out Admin session
 */
async function adminCloudSignOut() {
    if (!supabaseClient) return;
    await supabaseClient.auth.signOut();
}

/**
 * Check if current visitor holds a valid Admin session signed by Supabase Cloud
 */
async function checkAdminCloudSession() {
    if (!supabaseClient) return false;
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        return !!session;
    } catch (err) {
        return false;
    }
}

/**
 * Uploads wallpaper image/video to Supabase Storage & Database (Enforced by RLS)
 */
async function uploadToCloud(wallpaperData) {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('wallpapers')
            .insert([wallpaperData])
            .select();
        if (error) throw error;
        return data ? data[0] : null;
    } catch (err) {
        console.error("Cloud upload rejected by RLS server:", err);
        return null;
    }
}

/**
 * Fetches all wallpapers live from Cloud Database for public visitors
 */
async function fetchFromCloud() {
    if (!supabaseClient) return null;
    try {
        const { data, error } = await supabaseClient
            .from('wallpapers')
            .select('*')
            .order('createdAt', { ascending: false });
        if (error) throw error;
        return data;
    } catch (err) {
        console.error("Cloud fetch error:", err);
        return null;
    }
}

/**
 * Deletes wallpaper entry from Cloud Database (Enforced by RLS)
 */
async function deleteFromCloud(id) {
    if (!supabaseClient) return false;
    try {
        const { error } = await supabaseClient
            .from('wallpapers')
            .delete()
            .eq('id', id);
        return !error;
    } catch (err) {
        console.error("Cloud delete rejected by RLS server:", err);
        return false;
    }
}
