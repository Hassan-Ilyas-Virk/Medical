import fs from "fs";
import { transcribeFile } from "../services.js/deepgramService.js";
import { analyzeToClinicalSections } from "../services.js/gemini.service.js";

/**
 * POST /api/process-audio
 * Form-data with file field "audio"
 * No database interactions; returns transcription, extracted info, and analysis.
 */
export const processAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: "error",
        message: "No audio file uploaded (field: audio)"
      });
    }

    const filePath = req.file.path;
    console.log("📁 Processing audio file:", filePath);

    // 1) Transcribe audio (with graceful fallbacks)
    console.log("🎧 Transcribing audio...");
    let transcript = null;
    try {
      const dg = await transcribeFile(filePath);
      transcript = dg.transcript;
      console.log(`✅ Transcription complete: ${transcript.length} characters`);
    } catch (e) {
      console.warn("⚠️ Deepgram transcription failed:", e.message || String(e));
      // Allow transcript provided directly via multipart form-data text field
      if (req.body && typeof req.body.transcript === 'string' && req.body.transcript.trim().length > 0) {
        transcript = req.body.transcript.trim();
        console.log("📝 Using provided transcript from request body");
      } else if (process.env.ALLOW_FAKE_TRANSCRIPT === 'true') {
        // Minimal built-in fallback for local testing when internet is blocked
        transcript = `Patient: John Doe, 45-year-old male.\nChief complaint: persistent headache for 3 days with photophobia and nausea.\nPast medical history: hypertension.\nMedications: Lisinopril 10mg daily, Aspirin 81mg.\nExam: afebrile, normal neuro exam.\nPlan: CT head to rule out intracranial pathology.`;
        console.log("🧪 Using fake transcript (ALLOW_FAKE_TRANSCRIPT=true)");
      }
    } finally {
      // Delete uploaded temp file
      try { fs.unlinkSync(filePath); } catch (_) { /* ignore */ }
    }

    if (!transcript) {
      return res.status(503).json({
        status: "error",
        message: "Transcription service unreachable. Provide 'transcript' text in the request or set ALLOW_FAKE_TRANSCRIPT=true for local testing."
      });
    }

    // Log full transcript to terminal for visibility
    console.log("\n🗒️ Transcript:\n" + transcript + "\n");

    // 2) Analyze with Gemini into the requested clinical sections
    console.log("🤖 Analyzing transcript into clinical sections...");
    const result = await analyzeToClinicalSections(transcript);

    return res.json({
      status: "success",
      sections: result.parsed ?? {
        chiefComplaints: "",
        historyOfPresentIllness: "",
        pastMedicalSurgicalHistory: "",
        allergies: "",
        medications: "",
        familyHistory: "",
        socialHistory: "",
        examinationFindings: "",
        investigations: "",
        diagnosisImpression: "",
        differentialDiagnosis: "",
        prescriptions: ""
      },
      error: result.error || null
    });
  } catch (err) {
    console.error("❌ processAudio error:", err);
    return res.status(500).json({
      status: "error",
      message: err.message || String(err)
    });
  }
};


