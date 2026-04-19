const tabs = document.querySelectorAll('.tab');
const panels = document.querySelectorAll('.panel');
const explainerForm = document.getElementById('explainer-form');
const plannerForm = document.getElementById('planner-form');
const assignmentForm = document.getElementById('assignment-form');
const careerForm = document.getElementById('career-form');
const stressOutput = document.getElementById('stress-output');

const explainerOutput = document.getElementById('explainer-output');
const plannerOutput = document.getElementById('planner-output');
const assignmentOutput = document.getElementById('assignment-output');
const careerOutput = document.getElementById('career-output');

function setActiveTab(tab) {
  tabs.forEach(t => t.classList.remove('active'));
  panels.forEach(panel => panel.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(tab.dataset.target).classList.add('active');
}

tabs.forEach(tab => tab.addEventListener('click', () => setActiveTab(tab)));

const showLoading = (container, message = 'Generating content...') => {
  container.innerHTML = `<div class="section-card"><p>${message}</p></div>`;
};

const showError = (container, error) => {
  container.innerHTML = `<div class="section-card"><h3>Oops</h3><p>${error}</p></div>`;
};

async function postJSON(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Server error');
  return data;
}

function renderExplainer(data) {
  const examples = data.examples || [];
  const quizQuestions = data.quizQuestions || [];
  return `
    <div class="section-card">
      <h3>Simple Explanation</h3>
      <p>${data.simpleExplanation || 'No explanation available.'}</p>
    </div>
    <div class="section-card diagram">
      <h3>Visual Guide</h3>
      <pre>${data.diagram || 'No diagram available.'}</pre>
    </div>
    <div class="section-card">
      <h3>Examples</h3>
      <ul>${examples.map(item => `<li>${item}</li>`).join('')}</ul>
    </div>
    <div class="section-card">
      <h3>Quiz Questions</h3>
      <ul>${quizQuestions.map(item => `<li>${item}</li>`).join('')}</ul>
    </div>
  `;
}

function renderPlanner(data) {
  return `
    <div class="section-card">
      <h3>Daily Timetable</h3>
      <p>${data.dailyTimetable || 'No timetable available.'}</p>
    </div>
    <div class="section-card">
      <h3>Revision Schedule</h3>
      <p>${data.revisionSchedule || 'No revision schedule available.'}</p>
    </div>
    <div class="section-card">
      <h3>Weak Topic Priority</h3>
      <p>${data.weakTopicPriority || 'No weak-topic advice available.'}</p>
    </div>
  `;
}

function renderAssignment(data) {
  return `
    <div class="section-card">
      <h3>Summary</h3>
      <p>${data.summary || 'No summary available.'}</p>
    </div>
    <div class="section-card">
      <h3>Suggested Structure</h3>
      <p>${data.structure || 'No structure available.'}</p>
    </div>
    <div class="section-card">
      <h3>References</h3>
      <p>${data.references || 'No references available.'}</p>
    </div>
    <div class="section-card">
      <h3>Plagiarism-safe Suggestions</h3>
      <ul>${(data.plagiarismSafeSuggestions || []).map(item => `<li>${item}</li>`).join('')}</ul>
    </div>
  `;
}

function renderStress(data, mood) {
  return `
    <div class="section-card">
      <h3>${mood.charAt(0).toUpperCase() + mood.slice(1)} Suggestions</h3>
      <ul>
        <li><strong>Breathing exercise:</strong> ${data.breathingExercise || 'No guidance available.'}</li>
        <li><strong>Study break:</strong> ${data.studyBreak || 'No break guidance available.'}</li>
        <li><strong>Motivational tip:</strong> ${data.motivationalTip || 'No tip available.'}</li>
      </ul>
    </div>
  `;
}

function renderCareer(data) {
  return `
    <div class="section-card">
      <h3>Target Role</h3>
      <p>${data.role || 'No role identified.'}</p>
    </div>
    <div class="section-card">
      <h3>Key Skills Required</h3>
      <ul>${(data.skills || []).map(skill => `<li>${skill}</li>`).join('')}</ul>
    </div>
    <div class="section-card">
      <h3>Free Course Ideas</h3>
      <ul>${(data.freeCourses || []).map(course => `<li>${course}</li>`).join('')}</ul>
    </div>
    <div class="section-card">
      <h3>Project Ideas</h3>
      <ul>${(data.projectIdeas || []).map(project => `<li>${project}</li>`).join('')}</ul>
    </div>
    <div class="section-card">
      <h3>Internship Roadmap</h3>
      <p>${data.internshipRoadmap || 'No internship advice available.'}</p>
    </div>
  `;
}

explainerForm.addEventListener('submit', async event => {
  event.preventDefault();
  const topic = document.getElementById('topic-input').value.trim();
  if (!topic) return;
  showLoading(explainerOutput, 'Generating explanation...');
  try {
    const data = await postJSON('/api/explain', { topic });
    explainerOutput.innerHTML = renderExplainer(data);
  } catch (error) {
    showError(explainerOutput, error.message);
  }
});

plannerForm.addEventListener('submit', async event => {
  event.preventDefault();
  const subjects = document.getElementById('subjects-input').value.split(',').map(s => s.trim()).filter(Boolean);
  const examDate = document.getElementById('exam-date-input').value;
  const freeHours = parseInt(document.getElementById('free-hours-input').value, 10) || 2;
  if (!subjects.length || !examDate) return;
  showLoading(plannerOutput, 'Building your study plan...');
  try {
    const data = await postJSON('/api/plan', { subjects, examDate, freeHours });
    plannerOutput.innerHTML = renderPlanner(data);
  } catch (error) {
    showError(plannerOutput, error.message);
  }
});

assignmentForm.addEventListener('submit', async event => {
  event.preventDefault();
  const question = document.getElementById('assignment-input').value.trim();
  if (!question) return;
  showLoading(assignmentOutput, 'Analyzing assignment question...');
  try {
    const data = await postJSON('/api/assignment', { question });
    assignmentOutput.innerHTML = renderAssignment(data);
  } catch (error) {
    showError(assignmentOutput, error.message);
  }
});

careerForm.addEventListener('submit', async event => {
  event.preventDefault();
  const goal = document.getElementById('goal-input').value.trim();
  if (!goal) return;
  showLoading(careerOutput, 'Creating your career roadmap...');
  try {
    const data = await postJSON('/api/career', { goal });
    careerOutput.innerHTML = renderCareer(data);
  } catch (error) {
    showError(careerOutput, error.message);
  }
});

const moodButtons = document.querySelectorAll('.mood-btn');
moodButtons.forEach(button => button.addEventListener('click', async () => {
  const mood = button.dataset.mood;
  showLoading(stressOutput, 'Finding stress relief tips...');
  try {
    const data = await postJSON('/api/stress', { mood });
    stressOutput.innerHTML = renderStress(data, mood);
  } catch (error) {
    showError(stressOutput, error.message);
  }
}));

window.addEventListener('load', () => {
  explainerOutput.innerHTML = `<div class="section-card"><p>Enter a topic and generate an AI-powered explanation.</p></div>`;
});
