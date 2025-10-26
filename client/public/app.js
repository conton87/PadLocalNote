// The Pad - Application Logic

// Import DB functions
const { initDB, addIdea, updateIdea, getIdea, getAllIdeas, searchIdeas, toggleStatus } = window.DB;

// State
let currentIdea = null;
let allIdeas = [];
let debounceTimer = null;

// DOM Elements
const listView = document.getElementById('listView');
const editorView = document.getElementById('editorView');
const ideasList = document.getElementById('ideasList');
const searchInput = document.getElementById('searchInput');
const createButton = document.getElementById('createButton');
const backButton = document.getElementById('backButton');

// Editor elements
const ideaDate = document.getElementById('ideaDate');
const titleInput = document.getElementById('titleInput');
const statusDropdown = document.getElementById('statusDropdown');
const toggleStatusButton = document.getElementById('toggleStatusButton');
const captureInput = document.getElementById('captureInput');
const developInput = document.getElementById('developInput');
const queryInput = document.getElementById('queryInput');
const nextInput = document.getElementById('nextInput');
const tagsInput = document.getElementById('tagsInput');
const tagsDisplay = document.getElementById('tagsDisplay');

// Initialize app
async function init() {
  try {
    await initDB();
    await loadIdeas();
    setupEventListeners();
    console.log('App initialized successfully');
  } catch (error) {
    console.error('Failed to initialize app:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Navigation
  createButton.addEventListener('click', handleCreateIdea);
  backButton.addEventListener('click', handleBackToList);
  
  // Search
  searchInput.addEventListener('input', handleSearch);
  
  // Editor auto-save
  titleInput.addEventListener('input', () => debouncedSave());
  statusDropdown.addEventListener('change', handleStatusChange);
  toggleStatusButton.addEventListener('click', handleToggleStatus);
  captureInput.addEventListener('input', () => debouncedSave());
  developInput.addEventListener('input', () => debouncedSave());
  queryInput.addEventListener('input', () => debouncedSave());
  nextInput.addEventListener('input', () => debouncedSave());
  tagsInput.addEventListener('keydown', handleTagInput);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Esc to go back to list
    if (e.key === 'Escape' && !listView.classList.contains('hidden')) {
      return;
    }
    if (e.key === 'Escape' && !editorView.classList.contains('hidden')) {
      e.preventDefault();
      handleBackToList();
    }
    
    // Ctrl/Cmd + F to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f' && !editorView.classList.contains('hidden')) {
      e.preventDefault();
      handleBackToList();
      setTimeout(() => searchInput.focus(), 200);
    }
  });
}

// Load all ideas from database
async function loadIdeas() {
  try {
    allIdeas = await getAllIdeas();
    renderIdeasList(allIdeas);
  } catch (error) {
    console.error('Failed to load ideas:', error);
  }
}

// Render the ideas list
function renderIdeasList(ideas) {
  if (ideas.length === 0) {
    ideasList.innerHTML = '<div class="empty-state">No ideas yet</div>';
    return;
  }
  
  ideasList.innerHTML = ideas.map(idea => {
    const preview = getIdeaPreview(idea);
    const dateStr = formatDate(idea.updatedAt);
    
    return `
      <div class="idea-card ${idea.status}" onclick="openIdea('${idea.id}')" data-testid="card-idea-${idea.id}">
        <div class="idea-card-header">
          <h3 class="idea-card-title" data-testid="text-title-${idea.id}">${escapeHtml(idea.title || 'Untitled')}</h3>
          <span class="idea-card-status ${idea.status}" data-testid="text-status-${idea.id}">${idea.status}</span>
        </div>
        <div class="idea-card-meta">
          <span data-testid="text-date-${idea.id}">${dateStr}</span>
        </div>
        <p class="idea-card-preview" data-testid="text-preview-${idea.id}">${escapeHtml(preview)}</p>
      </div>
    `;
  }).join('');
}

// Get preview text from last edited section
function getIdeaPreview(idea) {
  const sections = [idea.next, idea.query, idea.develop, idea.capture];
  for (const section of sections) {
    if (section && section.trim()) {
      const firstLine = section.split('\n')[0];
      return firstLine.substring(0, 80) + (firstLine.length > 80 ? '...' : '');
    }
  }
  return 'No content yet';
}

// Format timestamp to human-readable date
function formatDate(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''} ago`;
  
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Handle search input
async function handleSearch(e) {
  const query = e.target.value;
  try {
    const results = await searchIdeas(query);
    renderIdeasList(results);
  } catch (error) {
    console.error('Search failed:', error);
  }
}

// Handle create new idea
async function handleCreateIdea() {
  const newIdea = {
    id: crypto.randomUUID(),
    title: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'open',
    tags: [],
    capture: '',
    develop: '',
    query: '',
    next: ''
  };
  
  try {
    await addIdea(newIdea);
    openIdeaEditor(newIdea);
    allIdeas = await getAllIdeas();
  } catch (error) {
    console.error('Failed to create idea:', error);
  }
}

// Open idea in editor
window.openIdea = async function(id) {
  try {
    const idea = await getIdea(id);
    if (idea) {
      openIdeaEditor(idea);
    }
  } catch (error) {
    console.error('Failed to open idea:', error);
  }
};

// Open idea editor view
function openIdeaEditor(idea) {
  currentIdea = idea;
  
  // Populate editor
  ideaDate.textContent = new Date(idea.createdAt).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  titleInput.value = idea.title;
  statusDropdown.value = idea.status;
  updateToggleButton(idea.status);
  captureInput.value = idea.capture;
  developInput.value = idea.develop;
  queryInput.value = idea.query;
  nextInput.value = idea.next;
  renderTags(idea.tags);
  
  // Switch views with animation
  editorView.classList.remove('hidden');
  editorView.style.transform = 'translateX(100%)';
  editorView.style.opacity = '0';
  
  requestAnimationFrame(() => {
    listView.style.transform = 'translateX(-20%)';
    listView.style.opacity = '0.8';
    editorView.style.transform = 'translateX(0)';
    editorView.style.opacity = '1';
  });
  
  setTimeout(() => {
    listView.classList.add('hidden');
    listView.style.transform = '';
    listView.style.opacity = '';
  }, 150);
  
  // Focus title if empty
  if (!idea.title) {
    setTimeout(() => titleInput.focus(), 150);
  }
}

// Handle back to list
function handleBackToList() {
  // Animate transition back to list
  editorView.style.transform = 'translateX(100%)';
  editorView.style.opacity = '0';
  
  listView.classList.remove('hidden');
  listView.style.transform = 'translateX(-20%)';
  listView.style.opacity = '0.8';
  
  requestAnimationFrame(() => {
    listView.style.transform = 'translateX(0)';
    listView.style.opacity = '1';
  });
  
  setTimeout(() => {
    editorView.classList.add('hidden');
    editorView.style.transform = '';
    editorView.style.opacity = '';
    currentIdea = null;
  }, 150);
  
  loadIdeas();
}

// Debounced save function
function debouncedSave() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  
  debounceTimer = setTimeout(async () => {
    await saveCurrentIdea();
  }, 400);
}

// Save current idea
async function saveCurrentIdea() {
  if (!currentIdea) return;
  
  currentIdea.title = titleInput.value;
  currentIdea.status = statusDropdown.value;
  currentIdea.capture = captureInput.value;
  currentIdea.develop = developInput.value;
  currentIdea.query = queryInput.value;
  currentIdea.next = nextInput.value;
  currentIdea.updatedAt = Date.now();
  
  try {
    await updateIdea(currentIdea);
    showSaveIndicator();
  } catch (error) {
    console.error('Failed to save idea:', error);
  }
}

// Show save indicator
function showSaveIndicator() {
  let indicator = document.querySelector('.save-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = 'save-indicator';
    indicator.textContent = 'Saved';
    document.body.appendChild(indicator);
  }
  
  indicator.classList.add('show');
  setTimeout(() => {
    indicator.classList.remove('show');
  }, 1500);
}

// Handle status dropdown change
function handleStatusChange(e) {
  updateToggleButton(e.target.value);
  debouncedSave();
}

// Handle toggle status button
async function handleToggleStatus() {
  if (!currentIdea) return;
  
  const newStatus = currentIdea.status === 'open' ? 'closed' : 'open';
  currentIdea.status = newStatus;
  statusDropdown.value = newStatus;
  updateToggleButton(newStatus);
  
  await saveCurrentIdea();
}

// Update toggle button text
function updateToggleButton(status) {
  toggleStatusButton.textContent = status === 'open' ? 'Close' : 'Reopen';
}

// Handle tag input
function handleTagInput(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    addTag();
  }
}

// Add tag
function addTag() {
  const value = tagsInput.value.trim();
  if (!value) return;
  
  // Split by comma and add all tags
  const newTags = value.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
  
  newTags.forEach(tag => {
    if (!currentIdea.tags.includes(tag)) {
      currentIdea.tags.push(tag);
    }
  });
  
  tagsInput.value = '';
  renderTags(currentIdea.tags);
  debouncedSave();
}

// Remove tag
window.removeTag = function(tag) {
  currentIdea.tags = currentIdea.tags.filter(t => t !== tag);
  renderTags(currentIdea.tags);
  debouncedSave();
};

// Render tags
function renderTags(tags) {
  if (tags.length === 0) {
    tagsDisplay.innerHTML = '';
    return;
  }
  
  tagsDisplay.innerHTML = tags.map(tag => `
    <span class="tag-chip" data-testid="tag-${tag}">
      ${escapeHtml(tag)}
      <button class="tag-remove" onclick="removeTag('${escapeHtml(tag)}')" aria-label="Remove tag" data-testid="button-remove-tag-${tag}">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </span>
  `).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Start the app
init();
