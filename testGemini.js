// testGemini.js - Test Gemini API without using Deepgram
import dotenv from "dotenv";
import { analyzeWithGemini } from "./src/services.js/gemini.service.js";
import axios from "axios";

dotenv.config();

const testGemini = async () => {
  console.log("🤖 Testing Gemini API...\n");

  // Check if API key is available
  if (!process.env.GEMINI_API_KEY) {
    console.error("❌ GEMINI_API_KEY is not set in .env file");
    console.log("Please add your Gemini API key to .env:");
    console.log("GEMINI_API_KEY=your_api_key_here");
    console.log("\nGet your API key from: https://aistudio.google.com/app/apikey");
    process.exit(1);
  }

  console.log("🔑 Gemini API Key found");
  
  // Test network connectivity
  console.log("🌐 Checking internet connectivity...");
  try {
    await axios.get("https://www.google.com", { timeout: 5000 });
    console.log("✅ Internet connection OK\n");
  } catch (error) {
    console.error("❌ Cannot connect to the internet");
    console.error("Please check your network connection and try again.\n");
    process.exit(1);
  }

  // Sample medical transcript (mock data - no Deepgram needed)
  const sampleTranscript = `
Patient: John Doe, 45 years old male
Chief Complaint: Persistent headache for the past 3 days

History of Present Illness:
The patient reports experiencing severe headaches starting 3 days ago. 
The pain is localized to the frontal region and is described as throbbing in nature.
Pain intensity is 7/10. Associated with photophobia and mild nausea.
No vomiting, no fever, no neck stiffness.

Past Medical History:
- Hypertension (diagnosed 2 years ago, controlled with medication)
- No history of migraines
- No recent head trauma

Current Medications:
- Lisinopril 10mg daily
- Aspirin 81mg daily

Physical Examination:
- BP: 140/90 mmHg
- Heart Rate: 78 bpm
- Temperature: 98.6°F
- Neurological exam: Normal, no focal deficits
- Fundoscopic exam: Normal

Assessment and Plan:
Patient presents with new-onset severe headache with concerning features.
Will order CT scan to rule out intracranial pathology.
Started on pain management with ibuprofen 400mg.
Follow-up in 24 hours or sooner if symptoms worsen.
Patient advised to seek immediate care if develops fever, neck stiffness, or neurological symptoms.
`;

  // Sample previous visits (mock data)
  const previousVisits = [
    {
      date: new Date("2024-01-15"),
      summary: "Routine check-up. Blood pressure well controlled. No complaints.",
      transcriptSnippet: "Patient doing well on current hypertension medications..."
    },
    {
      date: new Date("2024-06-20"),
      summary: "Follow-up for hypertension. BP stable. Refilled prescriptions.",
      transcriptSnippet: "Blood pressure readings within normal range..."
    }
  ];

  try {
    console.log("📤 Sending transcript to Gemini for analysis...");
    console.log(`📝 Transcript length: ${sampleTranscript.length} characters`);
    console.log(`📊 Previous visits: ${previousVisits.length}\n`);

    const result = await analyzeWithGemini(sampleTranscript, previousVisits);

    if (result.error) {
      console.error("❌ Gemini API Error:", result.error);
      process.exit(1);
    }

    console.log("\n" + "=".repeat(60));
    console.log("📋 GEMINI ANALYSIS RESULTS");
    console.log("=".repeat(60) + "\n");

    if (result.parsed) {
      console.log("✅ Successfully parsed JSON response\n");
      
      console.log("📌 SUMMARY:");
      console.log(result.parsed.summary || "N/A");
      console.log("\n" + "-".repeat(60) + "\n");

      if (result.parsed.reasoning) {
        console.log("🔍 CLINICAL REASONING:\n");
        
        if (result.parsed.reasoning.trend_analysis) {
          console.log("📈 Trend Analysis:");
          console.log(result.parsed.reasoning.trend_analysis);
          console.log();
        }

        if (result.parsed.reasoning.diagnosis && result.parsed.reasoning.diagnosis.length > 0) {
          console.log("🩺 Diagnosis:");
          result.parsed.reasoning.diagnosis.forEach((d, i) => {
            console.log(`  ${i + 1}. ${d}`);
          });
          console.log();
        }

        if (result.parsed.reasoning.plan && result.parsed.reasoning.plan.length > 0) {
          console.log("📋 Treatment Plan:");
          result.parsed.reasoning.plan.forEach((p, i) => {
            console.log(`  ${i + 1}. ${p}`);
          });
          console.log();
        }

        if (result.parsed.reasoning.alerts && result.parsed.reasoning.alerts.length > 0) {
          console.log("⚠️  Clinical Alerts:");
          result.parsed.reasoning.alerts.forEach((a, i) => {
            console.log(`  ${i + 1}. ${a}`);
          });
          console.log();
        }
      }
    } else if (result.raw) {
      console.log("⚠️  Received response but couldn't parse as JSON\n");
      console.log("📄 RAW RESPONSE:");
      console.log(result.raw);
    } else {
      console.log("❌ No response received from Gemini");
    }

    console.log("\n" + "=".repeat(60));
    console.log("🎉 Gemini API test completed successfully!");
    console.log("=".repeat(60) + "\n");

  } catch (error) {
    console.error("\n❌ Unexpected Error:", error.message);
    console.error(error);
    process.exit(1);
  }

  process.exit(0);
};

testGemini();

