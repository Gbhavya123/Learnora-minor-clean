// Optional Gemini/Generative API helper. Uses GEMINI_API_KEY and GEMINI_MODEL env vars.
// If these are not provided, functions will gracefully return null so the controller
// can fall back to existing behaviour.

// Support alternate env name 'GEMINI_PAI' if used by the deployer
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GEMINI_PAI;
// Default to Gemini 2.5 Pro short name; set GEMINI_MODEL=2.5-pr in env to override
const GEMINI_MODEL = process.env.GEMINI_MODEL || '2.5-pr';
const GEMINI_API_URL = process.env.GEMINI_API_URL || `https://generative.googleapis.com/v1/models/${GEMINI_MODEL}:generate`;

export async function enrichRecommendationsWithGemini(promptText) {
    if (!GEMINI_API_KEY) return null;

    try {
        const payload = {
            // The structure below follows Google Generative API minimal example.
            // It may be adjusted to match the exact API surface for your model.
            prompt: {
                text: promptText,
            },
            temperature: 0.2,
            maxOutputTokens: 256,
        };

        // Ensure fetch is available (Node <18 fallback to node-fetch)
        let fetcher = typeof fetch !== 'undefined' ? fetch : null;
        if (!fetcher) {
            try {
                const mod = await import('node-fetch');
                fetcher = mod.default || mod;
            } catch (err) {
                console.error('fetch is not available and node-fetch failed to load:', err);
                return null;
            }
        }

        const res = await fetcher(GEMINI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${GEMINI_API_KEY}`,
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const text = await res.text();
            console.error('Gemini API error:', res.status, text);
            return null;
        }

        const json = await res.json();

        // Try to extract text from response in a tolerant way
        const text = json?.candidates?.[0]?.content?.text || json?.output?.[0]?.content?.text || json?.content?.text || JSON.stringify(json);

        return text;
    } catch (error) {
        console.error('Error calling Gemini:', error.message || error);
        return null;
    }
}

export default { enrichRecommendationsWithGemini };
