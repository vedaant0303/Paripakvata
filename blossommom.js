// Main Application Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize pregnancy tracker
    initPregnancyTracker();
    
    // Load stored documents
    loadStoredDocuments();
    
    // Setup event listeners
    setupEventListeners();
});

function initPregnancyTracker() {
    // Calculate current pregnancy week
    const dueDate = localStorage.getItem('pregnancyDueDate');
    if (dueDate) {
        updatePregnancyProgress(new Date(dueDate));
    } else {
        // Default to 40 weeks from now if no due date set
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + (40 * 7));
        updatePregnancyProgress(defaultDueDate);
    }
}

function updatePregnancyProgress(dueDate) {
    const today = new Date();
    const startDate = new Date(dueDate);
    startDate.setDate(startDate.getDate() - (40 * 7));
    
    const daysPassed = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    const currentWeek = Math.min(Math.floor(daysPassed / 7), 40);
    
    document.querySelector('.current-week').textContent = `Week ${currentWeek}`;
    updateWeekDetails(currentWeek);
    updateFetalDevelopment(currentWeek);
}

function updateWeekDetails(week) {
    const weekDetails = {
        24: [
            "You might notice more backaches as your belly grows",
            "Your uterus is now the size of a soccer ball",
            "You may experience leg cramps, especially at night",
            "Your baby is practicing breathing movements",
            "You might start noticing Braxton Hicks contractions"
        ]
        // Add details for other weeks...
    };
    
    const detailsList = document.querySelector('.week-details ul');
    detailsList.innerHTML = weekDetails[week]?.map(item => `<li>${item}</li>`).join('') || '';
}

function updateFetalDevelopment(week) {
    const developmentData = {
        24: {
            size: "About 12 inches long",
            comparison: "Size of an ear of corn",
            description: "Your baby's taste buds are developing now, and their lungs are forming branches of the respiratory tree. Their skin is still thin and translucent."
        }
        // Add data for other weeks...
    };
    
    const data = developmentData[week] || developmentData[24];
    document.querySelector('.baby-size').textContent = data.size;
    document.querySelector('.baby-comparison').textContent = `Size of ${data.comparison}`;
    document.querySelector('.week-details p').textContent = data.description;
}

function setupEventListeners() {
    // Week navigation
    document.querySelector('.week-btn:nth-child(1)').addEventListener('click', () => {
        const currentWeek = parseInt(document.querySelector('.current-week').textContent.replace('Week ', ''));
        if (currentWeek > 1) updatePregnancyProgressByWeek(currentWeek - 1);
    });
    
    document.querySelector('.week-btn:nth-child(3)').addEventListener('click', () => {
        const currentWeek = parseInt(document.querySelector('.current-week').textContent.replace('Week ', ''));
        if (currentWeek < 40) updatePregnancyProgressByWeek(currentWeek + 1);
    });
    
    // Community forum interactions
    document.querySelectorAll('.forum-post').forEach(post => {
        post.addEventListener('click', function() {
            // Handle post click (expand/view comments)
        });
    });
}

function updatePregnancyProgressByWeek(week) {
    document.querySelector('.current-week').textContent = `Week ${week}`;
    updateWeekDetails(week);
    updateFetalDevelopment(week);
}