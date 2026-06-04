const API_BASE_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
  initializeEventListeners();
});

function initializeEventListeners() {
  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('careerForm')?.addEventListener('submit', handleCareerFormSubmit);
  document.getElementById('chatForm')?.addEventListener('submit', handleChatSubmit);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.getElementById(`${tabName}-tab`)?.classList.add('active');
}

async function handleCareerFormSubmit(event) {
  event.preventDefault();

  const profile = {
    name: document.getElementById('studentName').value.trim(),
    educationStage: document.getElementById('educationStage').value,
    skills: document.getElementById('skills').value.split(',').map(item => item.trim()).filter(Boolean),
    interests: document.getElementById('interests').value.split(',').map(item => item.trim()).filter(Boolean),
    goals: document.getElementById('goals').value.trim(),
    preferredIndustries: document.getElementById('preferredIndustries').value.split(',').map(item => item.trim()).filter(Boolean),
    learningStyle: document.getElementById('learningStyle').value.trim(),
  };

  const errorEl = document.getElementById('careerError');
  const resultsEl = document.getElementById('careerResults');
  errorEl.classList.remove('show');
  resultsEl.innerHTML = '<p>🔄 Generating career recommendations...</p>';

  try {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate recommendations');
    }

    const data = await response.json();
    displayCareerRecommendations(data);
  } catch (error) {
    errorEl.textContent = 'Error: ' + error.message;
    errorEl.classList.add('show');
    resultsEl.innerHTML = '';
  }
}

function displayCareerRecommendations(data) {
  const resultsEl = document.getElementById('careerResults');
  let html = '<div class="result-card"><h3>Career Recommendations</h3>';
  html += `<div class="assistant-answer">${data.assistantMessage.replace(/\n/g, '<br>')}</div>`;
  if (data.sources && data.sources.length) {
    html += '<div class="sources-card"><h4>Sources</h4><ul>' + data.sources.map(source => `<li>${source}</li>`).join('') + '</ul></div>';
  }
  html += '</div>';
  resultsEl.innerHTML = html;
  resultsEl.scrollIntoView({ behavior: 'smooth' });
}

async function handleChatSubmit(event) {
  event.preventDefault();

  const message = document.getElementById('chatMessage').value.trim();
  if (!message) return;

  const chatHistory = document.getElementById('chatHistory');
  const chatError = document.getElementById('chatError');
  chatError.classList.remove('show');

  addChatMessage('user', message);
  document.getElementById('chatMessage').value = '';

  const loading = addChatMessage('assistant', '⏳ Thinking...');

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Chat request failed');
    }

    const data = await response.json();
    loading.remove();
    addChatMessage('assistant', data.assistantMessage);
    updateSourcesDisplay(data.sources || []);
  } catch (error) {
    loading.remove();
    chatError.textContent = 'Error: ' + error.message;
    chatError.classList.add('show');
    addChatMessage('assistant', '❌ Sorry, there was a problem answering your question.');
  }
}

function addChatMessage(role, message) {
  const historyEl = document.getElementById('chatHistory');
  const messageEl = document.createElement('div');
  messageEl.className = `chat-message ${role}`;
  messageEl.innerHTML = `<p>${message.replace(/\n/g, '<br>')}</p>`;
  historyEl.appendChild(messageEl);
  historyEl.scrollTop = historyEl.scrollHeight;
  return messageEl;
}

function updateSourcesDisplay(sources) {
  const container = document.getElementById('chatSources');
  if (!sources || sources.length === 0) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML = `<h4>📚 Sources</h4><ul>${sources.map(item => `<li>${item}</li>`).join('')}</ul>`;
}
