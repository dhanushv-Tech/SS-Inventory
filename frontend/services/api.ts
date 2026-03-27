const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3001";

export const api = {
    async get(endpoint: string) {
        const url = `${BASE_URL}${endpoint}`;
        console.log(`[API GET] Fetching: ${url}`);
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
            console.error(`[API ERROR] ${res.status} ${res.statusText} for ${url}`);
            throw new Error(`API Error: ${res.statusText}`);
        }
        return res.json();
    },

    async post(endpoint: string, data: any) {
        const res = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
        return res.json();
    }
};
