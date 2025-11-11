import axios from "axios";

/**
 * Safe JSON parser trying to extract JSON from model output.
 */
const tryParseJSON = (text) => {
  if (!text || typeof text !== "string") return null;
  // First try direct parse
  try {
    return JSON.parse(text);
  } catch (e) { /* fallthrough */ }

  // Attempt to locate first "{" ... "}" block
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    const candidate = text.slice(first, last + 1);
    try {
      return JSON.parse(candidate);
    } catch (e) {
      return null;
    }
  }
  return null;
};

/**
 * Build robust prompt with few-shot examples and strict JSON schema.
 * The function returns structured object or raw text fallback.
 */
export const analyzeWithGemini = async (currentTranscript, previousVisits = []) => {
  // Few-shot examples to encourage JSON output
  const fewShot = `
You are a clinical reasoning assistant. Always return a JSON object ONLY (no additional commentary)
following this schema EXACTLY:

{
  "summary": string,         // concise 1-2 sentence clinical summary
  "reasoning": {             // structured analysis
    "trend_analysis": string,
    "diagnosis": [string],
    "plan": [string],
    "alerts": [string]
  }
}

Example:
Input:
  currentTranscript: "Patient has worsening oral ulcers after stopping methotrexate..."
  previousVisits: [{ date: "...", summary: "oral ulcers earlier, held methotrexate" }]

Output:
{
  "summary": "Worsening oral ulcerations after methotrexate discontinuation, concerning for medication reaction.",
  "reasoning": {
    "trend_analysis": "Symptoms worsened since med stoppage; prior visits show recurrent ulcers.",
    "diagnosis": ["Medication-related mucosal reaction", "Consider Stevens-Johnson syndrome"],
    "plan": ["IV hydration", "Start high-dose corticosteroids", "Dermatology consult"],
    "alerts": ["Recurrent medication side-effects", "Possibility of systemic progression"]
  }
}

Now analyze the provided data and return JSON that matches the schema.
`;

  const prompt = `${fewShot}
CURRENT TRANSCRIPT:
${currentTranscript}

PREVIOUS VISITS (most recent first):
${previousVisits.map((v, i) => `Visit ${i + 1} - date: ${v.date}\nsummary: ${v.summary || "N/A"}\ntranscriptSnippet: ${v.transcriptSnippet || "N/A"}`).join("\n\n")}
  
Return only the required JSON object.
`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ Warning: GEMINI_API_KEY is not set in environment variables");
    return { parsed: null, raw: null, error: "GEMINI_API_KEY not configured" };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;

  try {
    console.log("🌐 Making request to Gemini API...");
    const resp = await axios.post(url, {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.0,
        topP: 0.95,
        maxOutputTokens: 800,
      }
    }, {
      headers: { 
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey
      },
      timeout: 60000
    });
    
    console.log(`✅ Received response with status: ${resp.status}`);

    // The exact response wrapper may vary; try to find text
    let text = null;
    // Common location per API: resp.data.candidates[0].content.parts[0].text
    if (resp.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      text = resp.data.candidates[0].content.parts[0].text;
    } else if (resp.data?.output?.[0]?.content?.text) {
      text = resp.data.output[0].content.text;
    } else if (typeof resp.data === "string") {
      text = resp.data;
    } else {
      text = JSON.stringify(resp.data);
    }

    const parsed = tryParseJSON(text);
    if (parsed) {
      console.log("✅ Gemini response parsed successfully");
      return { parsed, raw: text };
    }
    // fallback: return raw in structured field
    console.warn("⚠️ Gemini returned text but couldn't parse as JSON");
    return { parsed: null, raw: text };
  } catch (err) {
    // return error info so controller can handle
    if (err.code === 'ENOTFOUND') {
      console.error("❌ Network Error: Cannot reach Gemini API");
      console.error("   Possible causes:");
      console.error("   - No internet connection");
      console.error("   - DNS resolution failed");
      console.error("   - Firewall blocking the request");
      console.error("   - VPN or proxy required");
      return { parsed: null, raw: null, error: "Network error: Cannot reach Gemini API. Check your internet connection." };
    } else if (err.response) {
      console.error("❌ Gemini API Error:", err.response.status, err.response.data);
      return { parsed: null, raw: null, error: `API Error ${err.response.status}: ${JSON.stringify(err.response.data)}` };
    } else {
      console.error("❌ Gemini API Error:", err.message);
      return { parsed: null, raw: null, error: err.message || String(err) };
    }
  }
};

/**
 * Analyze transcript and return strictly the requested clinical sections as JSON.
 * Keys: chiefComplaints, historyOfPresentIllness, pastMedicalSurgicalHistory, allergies,
 * medications, familyHistory, socialHistory, examinationFindings, investigations, diagnosisImpression
 */
export const analyzeToClinicalSections = async (transcript) => {
  const schema = `{
  "chiefComplaints": string,
  "historyOfPresentIllness": string,
  "pastMedicalSurgicalHistory": string,
  "allergies": string,
  "medications": string,
  "familyHistory": string,
  "socialHistory": string,
  "examinationFindings": string,
  "investigations": string,
  "diagnosisImpression": string,
  "differentialDiagnosis": string,
  "prescriptions": string
}`;

  const prompt = `You are a clinical scribe. Extract information from the transcript and produce a very concise, professional, normalized summary for each section.
 Rules:
 - Return ONLY a JSON object that matches the schema EXACTLY (no extra keys, no commentary).
 - Do NOT copy the transcript verbatim. Paraphrase into clear, clinical phrasing.
 - Be brief and to the point (prefer 1 short sentence or compact phrase per section).
 - Do NOT invent content. Populate a section only if explicitly stated or clearly implied in the transcript.
 - If a section is not present, return an empty string for that field (""). Do not write N/A or Not mentioned.
 - Use neutral, formal tone. Avoid filler like "patient reports" when possible; write facts directly.
 - Only include Examination Findings and Investigations if expressly mentioned.
 - For prescriptions, include drug, dose, and frequency when stated; otherwise leave empty.
 - STRICT SEPARATION:
   • diagnosisImpression: a single, definitive diagnosis/impression if clearly stated. If the diagnosis is uncertain or phrased as "possible/likely/?/vs", LEAVE THIS EMPTY.
   • differentialDiagnosis: ONLY alternatives/possibilities (comma-separated). Do NOT include the definitive diagnosis here. Do NOT duplicate content between these two fields.
 - If only differentials are mentioned and no definitive diagnosis, leave diagnosisImpression empty and put items under differentialDiagnosis.

Schema:
${schema}

TRANSCRIPT:
${transcript}
`;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ Warning: GEMINI_API_KEY is not set in environment variables");
    return { parsed: null, raw: null, error: "GEMINI_API_KEY not configured" };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const maxAttempts = parseInt(process.env.GEMINI_MAX_ATTEMPTS || '3', 10);
  const initialDelay = parseInt(process.env.GEMINI_RETRY_INITIAL_MS || '1000', 10);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await axios.post(url, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.0, topP: 0.7, maxOutputTokens: 450 }
      }, {
        headers: { "Content-Type": "application/json", "X-goog-api-key": apiKey },
        timeout: 60000
      });

      let text = null;
      if (resp.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        text = resp.data.candidates[0].content.parts[0].text;
      } else if (typeof resp.data === "string") {
        text = resp.data;
      } else {
        text = JSON.stringify(resp.data);
      }

      const parsed = tryParseJSON(text);
      if (parsed) return { parsed, raw: text };
      return { parsed: null, raw: text, error: "Could not parse JSON" };
    } catch (err) {
      const status = err?.response?.status;
      const retriable = status === 503 || status === 429 || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT';
      if (retriable && attempt < maxAttempts) {
        const delay = initialDelay * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
        await sleep(delay);
        continue;
      }
      if (err.response) {
        return { parsed: null, raw: null, error: `API Error ${err.response.status}: ${JSON.stringify(err.response.data)}` };
      }
      return { parsed: null, raw: null, error: err.message || String(err) };
    }
  }
};