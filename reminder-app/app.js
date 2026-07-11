// REPLACE WITH YOUR API GATEWAY URL
const API_URL = 'https://2bm5mu02pe.execute-api.ap-south-1.amazonaws.com/prod';

// Handle frequency change
function handleFrequencyChange() {
    const frequency = document.getElementById('frequency').value;
    const daysGroup = document.getElementById('daysGroup');
    const dateGroup = document.getElementById('dateGroup');
    
    daysGroup.style.display = frequency === 'weekly' ? 'block' : 'none';
    dateGroup.style.display = frequency === 'monthly' ? 'block' : 'none';
}

// Load reminders on page load
document.addEventListener('DOMContentLoaded', () => {
    loadReminders();
});

// Handle form submission
document.getElementById('reminderForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const frequency = document.getElementById('frequency').value;
    let daysOfWeek = [];
    let dayOfMonth = null;
    
    if (frequency === 'weekly') {
        const checkboxes = document.querySelectorAll('.days-selector input:checked');
        daysOfWeek = Array.from(checkboxes).map(cb => parseInt(cb.value));
        
        if (daysOfWeek.length === 0) {
            alert('Please select at least one day for weekly reminders');
            return;
        }
    }
    
    if (frequency === 'monthly') {
        dayOfMonth = parseInt(document.getElementById('dayOfMonth').value);
        if (!dayOfMonth || dayOfMonth < 1 || dayOfMonth > 31) {
            alert('Please enter a valid day of month (1-31)');
            return;
        }
    }
    
    const reminder = {
        userId: 'default-user',
        title: document.getElementById('title').value,
        message: document.getElementById('message').value,
        time: document.getElementById('time').value,
        frequency: frequency,
        daysOfWeek: daysOfWeek,
        dayOfMonth: dayOfMonth,
        email: document.getElementById('email').value,
        phoneNumber: document.getElementById('phone').value || null,
        notificationType: document.getElementById('notificationType').value
    };
    
    try {
        const response = await fetch(`${API_URL}/reminders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reminder)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Show success message
            const successMsg = document.createElement('div');
            successMsg.className = 'success-message';
            successMsg.textContent = '✅ Reminder created successfully!';
            document.querySelector('.card').prepend(successMsg);
            
            setTimeout(() => successMsg.remove(), 3000);
            
            // Reset form
            document.getElementById('reminderForm').reset();
            
            // Reload reminders
            loadReminders();
        } else {
            alert('Error creating reminder: ' + data.error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to create reminder. Check console for details.');
    }
});

// Load all reminders
async function loadReminders() {
    const listDiv = document.getElementById('remindersList');
    listDiv.innerHTML = '<p class="loading">Loading reminders...</p>';
    
    try {
        const response = await fetch(`${API_URL}/reminders?userId=default-user`);
        const data = await response.json();
        
        if (data.success && data.reminders.length > 0) {
            listDiv.innerHTML = '';
            
            data.reminders
                .sort((a, b) => b.createdAt - a.createdAt)
                .forEach(reminder => {
                    const item = createReminderElement(reminder);
                    listDiv.appendChild(item);
                });
        } else {
            listDiv.innerHTML = '<p class="loading">No reminders yet. Add your first reminder above!</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        listDiv.innerHTML = '<p class="loading">Error loading reminders.</p>';
    }
}

// Create reminder HTML element
function createReminderElement(reminder) {
    const div = document.createElement('div');
    div.className = 'reminder-item';
    
    const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let frequencyText = reminder.frequency;
    
    if (reminder.frequency === 'weekly' && reminder.daysOfWeek) {
        const days = reminder.daysOfWeek.map(d => daysMap[d]).join(', ');
        frequencyText = `Weekly (${days})`;
    } else if (reminder.frequency === 'monthly' && reminder.dayOfMonth) {
        frequencyText = `Monthly (${reminder.dayOfMonth}th)`;
    }
    
    div.innerHTML = `
        <h3>⏰ ${reminder.title}</h3>
        <p>${reminder.message}</p>
        <div class="reminder-meta">
            <span class="reminder-badge">🕒 ${reminder.time}</span>
            <span class="reminder-badge">📅 ${frequencyText}</span>
            <span class="reminder-badge">📧 ${reminder.notificationType}</span>
            ${reminder.isActive ? '<span class="reminder-badge" style="background:#28a745">✅ Active</span>' : ''}
        </div>
        <button class="btn-delete" onclick="deleteReminder('${reminder.reminderId}')">Delete</button>
    `;
    
    return div;
}

// Delete reminder
async function deleteReminder(reminderId) {
    if (!confirm('Are you sure you want to delete this reminder?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/reminders/${reminderId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadReminders();
        } else {
            alert('Error deleting reminder');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to delete reminder');
    }
}