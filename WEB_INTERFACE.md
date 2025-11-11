# 🌐 Medical Audio Processing - Web Interface

A beautiful, user-friendly web interface for processing medical audio recordings with AI-powered transcription and analysis.

---

## 🚀 Quick Start

### 1. Start the Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

### 2. Open the Web Interface

Open your browser and navigate to:
```
http://localhost:5000
```

---

## 📋 Complete Workflow

### **Step 1: Upload Audio File** 📁

1. Click the upload area or drag and drop an audio file
2. Supported formats: MP3, WAV, M4A, FLAC
3. Click **"🎧 Transcribe Audio"** button

**What happens:**
- Audio is uploaded to the server
- Deepgram transcribes the audio
- Gemini AI extracts patient information (name, age, gender)
- Database is searched for matching patient

### **Step 2: View Transcription** 📝

After transcription completes, you'll see:
- **Confidence Score**: How accurate the transcription is
- **Duration**: Length of the audio recording
- **Word Count**: Number of words in transcript
- **Full Transcript**: Complete text transcription

### **Step 3: Patient Information** 👤

The system automatically:
- ✅ **Extracts** patient name, age, and gender from the transcript
- 🔍 **Searches** the database for matching patients
- 📋 **Auto-fills** the form with extracted information

**Two Scenarios:**

#### A) Existing Patient Found ✓
- Green badge shows "✓ Existing Patient"
- Form pre-filled with existing patient data
- Success message displayed

#### B) New Patient Required +
- Yellow badge shows "+ New Patient"
- Form pre-filled with extracted data
- You can **edit any field** before proceeding

**You can:**
- ✏️ Edit any auto-filled information
- ➕ Add phone number and email
- 🔄 Reset to original extracted values

### **Step 4: Process with AI** 🤖

Click **"🤖 Process with AI"** to:
1. Create/link patient record
2. Analyze transcript with Gemini AI
3. Generate clinical insights

**AI Analysis Includes:**
- 📋 **Clinical Summary**: Overview of the visit
- 📈 **Trend Analysis**: Changes from previous visits
- 🩺 **Diagnosis**: Suggested diagnoses
- 💊 **Treatment Plan**: Recommended treatments
- ⚠️ **Clinical Alerts**: Important warnings

### **Step 5: View Results** ✅

Review the complete analysis:
- Clinical summary
- Detailed reasoning
- Patient and visit IDs
- Number of previous visits considered

Click **"➕ Process New Recording"** to start over.

---

## 🎯 Features

### ✨ User-Friendly Interface
- Clean, modern design
- Step-by-step workflow
- Real-time feedback
- Loading indicators
- Error handling

### 🤖 AI-Powered
- Automatic patient information extraction
- Smart database matching
- Context-aware analysis
- Medical reasoning

### ✏️ Editable Fields
- All extracted information can be edited
- Manual entry if extraction fails
- Form validation
- Reset functionality

### 📊 Comprehensive Analysis
- Multi-step clinical reasoning
- Trend analysis from previous visits
- Diagnosis suggestions
- Treatment recommendations
- Clinical alerts

---

## 💻 Technical Details

### Frontend Files
```
public/
├── index.html  # Main HTML structure
├── styles.css  # Beautiful styling
└── app.js      # JavaScript functionality
```

### API Endpoints Used

1. **POST /api/process-audio**
   - Uploads and transcribes audio
   - Extracts patient information
   - Performs initial database search
   - Runs Gemini analysis

2. **POST /api/patients/verify-or-create**
   - Verifies extracted patient data
   - Creates new patient or links to existing
   - Returns patient information

3. **POST /api/visits/link-patient**
   - Links visit to specific patient
   - Used when patient already exists

---

## 🎨 Design Features

### Color Scheme
- Primary Blue: Actions and highlights
- Success Green: Existing patients, success states
- Warning Yellow: New patients, incomplete data
- Danger Red: Errors, critical alerts

### Responsive Design
- Works on desktop, tablet, and mobile
- Adaptive layouts
- Touch-friendly controls

### Smooth Animations
- Slide-in cards
- Smooth scrolling
- Hover effects
- Loading animations

---

## 📱 User Experience

### Loading States
Visual feedback during:
- Audio upload
- Transcription
- AI processing
- Database operations

### Error Handling
- Clear error messages
- Validation feedback
- Network error detection
- Graceful degradation

### Data Persistence
- Visit data retained during session
- Form values preserved
- Easy to reset and start over

---

## 🔒 Security

- CORS enabled for local development
- File type validation
- Input sanitization
- Size limits enforced

---

## 🚦 Status Indicators

| Badge | Meaning |
|-------|---------|
| ✓ Existing Patient (Green) | Patient found in database |
| + New Patient (Yellow) | New patient will be created |

---

## ⚙️ Configuration

Update API endpoint in `public/app.js` if needed:

```javascript
const API_BASE = 'http://localhost:5000/api';
```

---

## 📸 Workflow Screenshots

### 1. Upload Audio
```
┌─────────────────────────────────┐
│  📁 Step 1: Upload Audio File   │
├─────────────────────────────────┤
│                                 │
│        ⬆️                       │
│   Click or drag audio file      │
│                                 │
│   Supported: MP3, WAV, M4A      │
│                                 │
│   [🎧 Transcribe Audio]         │
└─────────────────────────────────┘
```

### 2. Patient Form
```
┌─────────────────────────────────┐
│  👤 Step 3: Patient Information │
│                    [+ New Patient]│
├─────────────────────────────────┤
│ Name*: [John Doe            ]  │
│ Age*:  [45                  ]  │
│ Gender: [Male            ▼]    │
│ Phone: [                    ]  │
│ Email: [                    ]  │
│                                 │
│    [🔄 Reset] [🤖 Process with AI]│
└─────────────────────────────────┘
```

### 3. AI Analysis
```
┌─────────────────────────────────┐
│  🤖 Step 4: AI Analysis         │
├─────────────────────────────────┤
│ 📋 Clinical Summary             │
│ Patient presents with...        │
│                                 │
│ 🩺 Diagnosis                    │
│ 1. Primary diagnosis            │
│ 2. Secondary consideration      │
│                                 │
│ 💊 Treatment Plan               │
│ 1. First intervention           │
│ 2. Follow-up recommendation     │
└─────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### Audio won't upload
- Check file format (MP3, WAV, M4A, FLAC)
- Ensure file isn't corrupted
- Check file size (should be reasonable)

### Transcription fails
- Verify DEEPGRAM_API_KEY is set
- Check internet connection
- Ensure API credits available

### Patient info not extracted
- Transcript may not contain patient details
- Manual entry is supported
- Edit fields as needed

### AI analysis missing
- Verify GEMINI_API_KEY is set
- Check Gemini API quota
- Review console for errors

---

## 🎓 Best Practices

1. **Clear Audio**: Better transcription quality
2. **Complete Information**: Include patient name and age in recording
3. **Review Extracted Data**: Always verify auto-filled information
4. **Add Contact Details**: Phone/email helps with patient management
5. **Check Analysis**: Review AI suggestions carefully

---

## 🚀 Next Steps

1. Start the server: `npm run dev`
2. Open browser: `http://localhost:5000`
3. Upload a medical audio recording
4. Review and edit patient information
5. Get AI-powered clinical insights!

---

**Built with:** HTML5, CSS3, Vanilla JavaScript, Express.js, Deepgram API, Google Gemini AI

**Perfect for:** Medical practices, clinics, healthcare providers, medical students

