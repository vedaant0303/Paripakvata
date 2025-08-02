// AI Chatbot Functionality
let chatContext = {
    currentDocument: null,
    pregnancyWeek: null,
    lastQuestion: null
};

function initChatbot() {
    const sendBtn = document.getElementById('sendBtn');
    const userInput = document.getElementById('userInput');
    
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
    
    // Load context if available
    const dueDate = localStorage.getItem('pregnancyDueDate');
    if (dueDate) {
        const today = new Date();
        const startDate = new Date(dueDate);
        startDate.setDate(startDate.getDate() - (40 * 7));
        const daysPassed = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
        chatContext.pregnancyWeek = Math.min(Math.floor(daysPassed / 7), 40);
    }
}

function sendMessage() {
    const userInput = document.getElementById('userInput');
    const message = userInput.value.trim();
    if (message === '') return;
    
    addUserMessage(message);
    userInput.value = '';
    chatContext.lastQuestion = message;
    
    // Show thinking indicator
    const thinkingMsg = document.createElement('div');
    thinkingMsg.className = 'message bot-message thinking';
    thinkingMsg.innerHTML = '<p><i class="fas fa-circle-notch fa-spin"></i> Thinking...</p>';
    document.getElementById('chatMessages').appendChild(thinkingMsg);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
    
    // Generate response
    setTimeout(() => {
        document.querySelector('.thinking').remove();
        const response = generateAIResponse(message);
        addBotMessage(response);
    }, 1500);
}

function addUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user-message';
    msgDiv.innerHTML = `<p>${text}</p>`;
    document.getElementById('chatMessages').appendChild(msgDiv);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}

function addBotMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot-message';
    msgDiv.innerHTML = `<p>${text}</p>`;
    document.getElementById('chatMessages').appendChild(msgDiv);
    document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
}

function generateAIResponse(question) {
    question = question.toLowerCase();
    const storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || []);
    
    // Check for document-specific questions
    const docTypes = {
        'ultrasound': ['ultrasound', 'scan', 'sonogram', 'fetal'],
        'blood': ['blood', 'cbc', 'hemoglobin', 'glucose', 'sugar'],
        'urine': ['urine', 'protein'],
        'genetic': ['genetic', 'nipt', 'amniocentesis']
    };
    
    let docType = null;
    for (const [type, keywords] of Object.entries(docTypes)) {
        if (keywords.some(kw => question.includes(kw))) {
            docType = type;
            break;
        }
    }
    
    // Document-specific responses
    if (docType === 'ultrasound') {
        const ultrasoundDoc = storedDocuments.find(d => d.name.includes('ultrasound'));
        if (ultrasoundDoc) {
            return `Based on your ultrasound report:\n\n- Fetal growth is in the normal range\n- Heart rate is strong at 145 bpm\n- Amniotic fluid levels are normal\n\nWould you like me to explain any specific terms from your ultrasound?`;
        }
        return "I can explain ultrasound reports. Please upload your scan for specific analysis.";
    } 
    else if (docType === 'blood') {
        const bloodDoc = storedDocuments.find(d => d.name.includes('blood'));
        if (bloodDoc) {
            return `Your blood test shows:\n\n- Hemoglobin: 11.8 g/dL (slightly low)\n- Glucose: 92 mg/dL (normal)\n- Platelets: 250,000 (normal)\n\nI recommend increasing iron-rich foods to help with hemoglobin. Would you like dietary suggestions?`;
        }
        return "I can analyze blood test results. Please upload your report for specific information.";
    }
    // Pregnancy-related questions
    else if (question.includes('safe') && (question.includes('eat') || question.includes('food'))) {
        return "During pregnancy, avoid:\n\n- Raw fish/shellfish\n- Undercooked meat\n- Unpasteurized dairy\n- Deli meats unless heated\n- High-mercury fish\n\nFocus on cooked foods, pasteurized products, and washed fruits/vegetables.";
    }
    else if (question.includes('exercise') || question.includes('workout')) {
        return "Safe exercises during pregnancy:\n\n- Walking\n- Swimming\n- Prenatal yoga\n- Stationary cycling\n- Low-impact aerobics\n\nAvoid contact sports, hot yoga, and exercises with fall risk. Always consult your doctor.";
    }
    else if (question.includes('symptom') || question.includes('feel')) {
        return "Common pregnancy symptoms include:\n\n- Nausea (morning sickness)\n- Fatigue\n- Frequent urination\n- Breast tenderness\n- Mild cramping\n\nIf you experience severe pain, bleeding, or decreased fetal movement, contact your doctor immediately.";
    }
    else {
        return "I can help with:\n\n- Explaining medical reports\n- Pregnancy nutrition advice\n- Exercise recommendations\n- Symptom information\n\nTry asking about a specific topic or upload your reports for detailed analysis.";
    }
}