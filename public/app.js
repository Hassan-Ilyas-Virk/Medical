// State
let currentFile = null;

// API Base URL
const API_BASE = 'http://localhost:5000/api';

// DOM Elements
const uploadArea = document.getElementById('upload-area');
const audioFileInput = document.getElementById('audio-file');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const fileSize = document.getElementById('file-size');
const transcribeBtn = document.getElementById('transcribe-btn');

const formSection = document.getElementById('form-section');
const clinicalForm = document.getElementById('clinical-form');
const fields = {
    chiefComplaints: document.getElementById('chiefComplaints'),
    historyOfPresentIllness: document.getElementById('historyOfPresentIllness'),
    pastMedicalSurgicalHistory: document.getElementById('pastMedicalSurgicalHistory'),
    allergies: document.getElementById('allergies'),
    medications: document.getElementById('medications'),
    familyHistory: document.getElementById('familyHistory'),
    socialHistory: document.getElementById('socialHistory'),
    examinationFindings: document.getElementById('examinationFindings'),
    investigations: document.getElementById('investigations'),
    diagnosisImpression: document.getElementById('diagnosisImpression'),
    differentialDiagnosis: document.getElementById('differentialDiagnosis'),
    prescriptions: document.getElementById('prescriptions')
};
const newRecordingBtn = document.getElementById('new-recording-btn');
const downloadPdfBtn = document.getElementById('download-pdf-btn');

const loadingOverlay = document.getElementById('loading-overlay');
const loadingText = document.getElementById('loading-text');

// Event Listeners
uploadArea.addEventListener('click', () => audioFileInput.click());
uploadArea.addEventListener('dragover', handleDragOver);
uploadArea.addEventListener('dragleave', handleDragLeave);
uploadArea.addEventListener('drop', handleDrop);
audioFileInput.addEventListener('change', handleFileSelect);
transcribeBtn.addEventListener('click', handleTranscribe);
if (newRecordingBtn) {
    newRecordingBtn.addEventListener('click', resetAll);
}
if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', downloadPDF);
} else {
    console.error('Download PDF button not found');
}

// File Upload Handlers
function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragging');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragging');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragging');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
}

function handleFile(file) {
    if (!file.type.startsWith('audio/')) {
        alert('Please select an audio file');
        return;
    }

    currentFile = file;
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    fileInfo.style.display = 'block';
    transcribeBtn.disabled = false;
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// Upload & Analyze
async function handleTranscribe() {
    if (!currentFile) return;

    showLoading('Uploading and analyzing...');

    const formData = new FormData();
    formData.append('audio', currentFile);

    try {
        const response = await fetch(`${API_BASE}/process-audio`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.status === 'success') {
            populateForm(data.sections || {});
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Upload/Analyze error:', error);
        alert('Failed to analyze. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
}

function populateForm(sections) {
    Object.keys(fields).forEach((key) => {
        fields[key].value = sections[key] || '';
    });
    formSection.style.display = 'block';
    formSection.scrollIntoView({ behavior: 'smooth' });
}

// Loading Overlay
function showLoading(message) {
    loadingText.textContent = message;
    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}

// Reset All
function resetAll() {
    currentFile = null;
    audioFileInput.value = '';
    fileInfo.style.display = 'none';
    transcribeBtn.disabled = true;
    clinicalForm.reset();
    formSection.style.display = 'none';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Download PDF
function downloadPDF() {
    try {
        console.log('Download PDF clicked');
        
        // Check for jsPDF (UMD build exposes as window.jspdf.jsPDF)
        let JsPDFClass;
        if (typeof window.jspdf !== 'undefined') {
            JsPDFClass = window.jspdf.jsPDF || window.jspdf;
        } else {
            alert('PDF library not loaded. Please refresh the page and try again.');
            console.error('jsPDF not found. Make sure the script is loaded.');
            return;
        }
        
        const doc = new JsPDFClass();
        
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 15;
        const maxWidth = pageWidth - 2 * margin;
        let yPos = margin;
        
        // Title
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Clinical Report', margin, yPos);
        yPos += 10;
        
        // Date
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        doc.text(`Date: ${today}`, margin, yPos);
        yPos += 12;
        
        // Section labels mapping
        const sectionLabels = {
            chiefComplaints: 'Chief Complaint(s)',
            historyOfPresentIllness: 'History of Present Illness (HPI)',
            pastMedicalSurgicalHistory: 'Past Medical / Surgical History',
            allergies: 'Allergies',
            medications: 'Medications',
            familyHistory: 'Family History',
            socialHistory: 'Social History',
            examinationFindings: 'Examination Findings',
            investigations: 'Investigations',
            diagnosisImpression: 'Diagnosis / Impression',
            differentialDiagnosis: 'Differential Diagnosis',
            prescriptions: 'Prescriptions'
        };
        
        // Add sections
        let hasContent = false;
        Object.keys(fields).forEach(key => {
            const value = fields[key]?.value?.trim() || '';
            if (value) {
                hasContent = true;
                // Check if we need a new page
                if (yPos > 270) {
                    doc.addPage();
                    yPos = margin;
                }
                
                // Section header
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                const headerLines = doc.splitTextToSize(sectionLabels[key], maxWidth);
                doc.text(headerLines, margin, yPos);
                yPos += headerLines.length * 5 + 2;
                
                // Section content
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                const contentLines = doc.splitTextToSize(value, maxWidth);
                doc.text(contentLines, margin, yPos);
                yPos += contentLines.length * 5 + 8;
            }
        });
        
        if (!hasContent) {
            alert('No content to export. Please fill in the form first.');
            return;
        }
        
        // Save PDF
        doc.save('clinical-report.pdf');
        console.log('PDF downloaded successfully');
    } catch (error) {
        console.error('PDF generation error:', error);
        alert('Error generating PDF: ' + error.message);
    }
}

