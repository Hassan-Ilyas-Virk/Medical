# Medical Backend - Simplified Workflow (No Database)

## 🎯 Overview

This backend accepts a medical audio file, transcribes it, and returns a structured JSON with clinical sections. There is no database, no patient matching, and no visit storage.

---

## 📊 Workflow

```
1) Upload Audio → 2) Transcribe (Deepgram) → 3) Analyze to Sections (Gemini) → 4) Respond JSON
```

---

## 🚀 API

### POST /api/process-audio

Request
```
Content-Type: multipart/form-data
Fields:
- audio: File (required)
- transcript: Text (optional fallback, used only if transcription fails)
```

Response (200)
```json
{
  "status": "success",
  "sections": {
    "chiefComplaints": "",
    "historyOfPresentIllness": "",
    "pastMedicalSurgicalHistory": "",
    "allergies": "",
    "medications": "",
    "familyHistory": "",
    "socialHistory": "",
    "examinationFindings": "",
    "investigations": "",
    "diagnosisImpression": "",
    "differentialDiagnosis": "",
    "prescriptions": ""
  },
  "error": null
}
```

Notes
- If Deepgram cannot be reached (timeout/network), the server will use the provided `transcript` field if present.
- If `ALLOW_FAKE_TRANSCRIPT=true` in `.env`, the server will use a built‑in sample transcript when Deepgram is unavailable and no `transcript` is provided (for local testing only).

---

## 🧪 Testing

Postman
- Method: POST
- URL: `http://localhost:5000/api/process-audio`
- Body → form-data
  - Key: `audio` (File), choose an audio (e.g., `D:\Personal Project\medical-backend\src\audio\sample_1.mp3`)
  - Optional: add `transcript` (Text) to bypass Deepgram if needed

PowerShell (Windows)
```bash
curl.exe -X POST "http://localhost:5000/api/process-audio" ^
  -F "audio=@pathto"
```

Plain cURL (macOS/Linux)
```bash
curl -X POST http://localhost:5000/api/process-audio \
  -F "audio=@src/audio/sample_1.mp3"
```

---

## 🔑 Environment Variables

```env
# APIs
DEEPGRAM_API_KEY=your_deepgram_key
GEMINI_API_KEY=your_gemini_key

# Server
PORT=5000

# Local testing fallbacks
ALLOW_FAKE_TRANSCRIPT=true              # optional; allows built-in dummy transcript if Deepgram is unreachable
GEMINI_MAX_ATTEMPTS=3                   # optional; retries for 503/429
GEMINI_RETRY_INITIAL_MS=1000            # optional; initial backoff delay
```

---

## ⚡ Quick Start

```bash
npm install

# Create .env and set keys
# DEEPGRAM_API_KEY, GEMINI_API_KEY (and optional ALLOW_FAKE_TRANSCRIPT)

npm run dev

# Test with audio
curl -X POST http://localhost:5000/api/process-audio \
  -F "audio=@src/audio/sample_1.mp3"
```

---

## 🛡️ Error Handling

- 400: Missing `audio` file in form-data
- 503 (Gemini overload): Server auto-retries with exponential backoff; if still failing, response includes `error` with details
- Deepgram network/timeout: uses provided `transcript` field; if none, uses fake transcript only when `ALLOW_FAKE_TRANSCRIPT=true`

---

## 🔍 Implementation Notes

- Only one route is exposed: `POST /api/process-audio`
- No database models, no patient records, no visit storage
- Output keys are fixed in English; values follow transcript language. If you need values forced to a target language, update the Gemini prompt.

---

## 📞 Support

1) Check server console logs (timeouts, retries, errors)
2) Verify `.env` keys are set and server restarted
3) If behind a firewall/VPN, use the `transcript` field or enable `ALLOW_FAKE_TRANSCRIPT`

