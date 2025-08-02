// AI Assistant Page Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize document list
    loadStoredDocuments();
    
    // Setup analysis button
    document.getElementById('analyzeBtn')?.addEventListener('click', analyzeReports);
    
    // Initialize chatbot if on page
    if (document.getElementById('chatMessages')) {
        initChatbot();
    }
});

function loadStoredDocuments() {
    const storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || []);
    const reportList = document.getElementById('reportList');
    
    if (reportList) {
        reportList.innerHTML = storedDocuments.map(doc => `
            <div class="report-item" data-id="${doc.id}">
                <div class="report-info">
                    <i class="fas ${doc.type === 'pdf' ? 'fa-file-pdf' : 'fa-file-image'} report-icon"></i>
                    <div>
                        <h4>${doc.name}</h4>
                        <p>${doc.date}</p>
                    </div>
                </div>
                <div class="report-actions">
                    <button onclick="askAboutDocument('${doc.id}')">
                        <i class="fas fa-robot"></i> Ask AI
                    </button>
                    <button onclick="removeDocument('${doc.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function analyzeReports() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    analyzeBtn.disabled = true;
    
    // Simulate AI analysis
    setTimeout(() => {
        const storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || []);
        const analysisResults = document.getElementById('analysisResults');
        
        if (analysisResults) {
            analysisResults.innerHTML = `
                <p>Analysis of ${storedDocuments.length} documents:</p>
                <ul>
                    ${storedDocuments.map(doc => `
                        <li>
                            <strong>${doc.name}</strong>: 
                            ${this.generateDocumentSummary(doc)}
                        </li>
                    `).join('')}
                </ul>
                <p>Ask me questions about any of these reports using the chat.</p>
            `;
        }
        
        document.getElementById('analysisSection').style.display = 'block';
        analyzeBtn.innerHTML = '<i class="fas fa-check"></i> Analysis Complete';
        
        setTimeout(() => {
            analyzeBtn.innerHTML = '<i class="fas fa-magic"></i> Analyze Reports';
            analyzeBtn.disabled = false;
        }, 3000);
    }, 3000);
}

function generateDocumentSummary(doc) {
    // This would be replaced with actual AI analysis in production
    if (doc.name.includes('ultrasound')) {
        return "Normal fetal development detected. All measurements within expected ranges.";
    } else if (doc.name.includes('blood')) {
        return "Blood work shows normal levels with slightly low hemoglobin (common in pregnancy).";
    }
    return "Document processed successfully. No abnormalities detected.";
}

function askAboutDocument(docId) {
    const storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || []);
    const document = storedDocuments.find(d => d.id == docId);
    
    if (document && typeof addBotMessage === 'function') {
        addBotMessage(`I see you're asking about ${document.name}. What would you like to know? I can explain terms, highlight important values, or summarize findings.`);
    } else {
        alert('Please open the AI Assistant page to ask questions about documents.');
    }
}

function removeDocument(docId) {
    let storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || []);
    storedDocuments = storedDocuments.filter(d => d.id != docId);
    localStorage.setItem('pregnancyDocuments', JSON.stringify(storedDocuments));
    loadStoredDocuments();
}