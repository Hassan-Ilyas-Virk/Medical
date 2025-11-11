import fs from "fs";
import { createClient } from "@deepgram/sdk";

export const transcribeFile = async (filePath) => {
  // Check if API key is available
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ Warning: DEEPGRAM_API_KEY is not set in environment variables");
    console.warn("Please add your Deepgram API key to the .env file");
    console.warn("Get your API key from: https://console.deepgram.com/");
    throw new Error("DEEPGRAM_API_KEY is required");
  } else {
    console.log(`🔑 API Key loaded: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)} (${apiKey.length} chars)`);
  }

  // Create client with the API key
  const dg = createClient(apiKey);

  const buffer = fs.readFileSync(filePath);
  console.log(`📁 File size: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
  
  // Detect mimetype by file extension
  const ext = filePath.split('.').pop().toLowerCase();
  const mimetypeMap = {
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
    'mp4': 'audio/mp4',
    'm4a': 'audio/mp4',
    'flac': 'audio/flac',
    'ogg': 'audio/ogg',
    'webm': 'audio/webm'
  };
  const mimetype = mimetypeMap[ext] || 'audio/wav';
  console.log(`🎵 Detected format: ${ext} (${mimetype})`);

  const { result, error } = await dg.listen.prerecorded.transcribeFile(
    buffer,
    {
      punctuate: true,
      model: "nova-2",
      smart_format: true,
      language: "en",
      detect_language: true
    }
  );
  
  if (error) {
    console.error("❌ Deepgram API Error:", error);
    throw new Error(`Deepgram transcription failed: ${error.message || error}`);
  }

  console.log(`📊 API Response received. Request ID: ${result.metadata?.request_id || 'N/A'}`);

  // try to safely extract data (based on the Deepgram response format)
  const channel = result.results?.channels?.[0];
  const alt = channel?.alternatives?.[0] ?? {};
  const transcript = alt.transcript ?? result.transcript ?? "";
  const confidence = alt.confidence ?? null;
  const segmentsRaw = alt.words ?? channel?.segments ?? [];

  const segments = (segmentsRaw || []).map(s => ({
    start: s.start ?? null,
    end: s.end ?? null,
    text: s.word ?? s.text ?? s.transcript ?? "",
    confidence: s.confidence ?? null
  }));

  const dgMeta = {
    request_id: result.metadata?.request_id ?? null,
    transaction_key: result.metadata?.transaction_key ?? null,
    model: result.metadata?.model_info?.name ?? result.metadata?.model ?? null,
    duration: result.metadata?.duration ?? null,
    created: result.metadata?.created ? new Date(result.metadata.created) : null,
    sha256: result.metadata?.sha256 ?? null
  };

  return {
    transcript,
    confidence,
    segments,
    meta: dgMeta,
    raw: result
  };
};
