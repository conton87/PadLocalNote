// The Pad - IndexedDB Storage Layer

const DB_NAME = 'thepad';
const DB_VERSION = 1;
const STORE_NAME = 'ideas';

let db = null;

/**
 * Initialize the IndexedDB database
 * @returns {Promise<IDBDatabase>}
 */
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Database failed to open:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      db = request.result;
      console.log('Database opened successfully');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;
      
      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        
        // Create indexes for efficient querying
        objectStore.createIndex('createdAt', 'createdAt', { unique: false });
        objectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        objectStore.createIndex('status', 'status', { unique: false });
        objectStore.createIndex('title_lower', 'title_lower', { unique: false });
        objectStore.createIndex('tags_flat', 'tags_flat', { unique: false });
        
        console.log('Database setup complete');
      }
    };
  });
}

/**
 * Add a new idea to the database
 * @param {Object} idea - The idea object to add
 * @returns {Promise<Object>}
 */
export async function addIdea(idea) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const objectStore = transaction.objectStore(STORE_NAME);
    
    // Prepare the idea with computed fields for indexing
    const ideaWithIndexes = {
      ...idea,
      title_lower: idea.title.toLowerCase(),
      tags_flat: idea.tags.join(',').toLowerCase()
    };
    
    const request = objectStore.add(ideaWithIndexes);
    
    request.onsuccess = () => {
      resolve(idea);
    };
    
    request.onerror = () => {
      console.error('Error adding idea:', request.error);
      reject(request.error);
    };
  });
}

/**
 * Update an existing idea
 * @param {Object} idea - The updated idea object
 * @returns {Promise<Object>}
 */
export async function updateIdea(idea) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const objectStore = transaction.objectStore(STORE_NAME);
    
    // Update computed fields for indexing
    const ideaWithIndexes = {
      ...idea,
      title_lower: idea.title.toLowerCase(),
      tags_flat: idea.tags.join(',').toLowerCase()
    };
    
    const request = objectStore.put(ideaWithIndexes);
    
    request.onsuccess = () => {
      resolve(idea);
    };
    
    request.onerror = () => {
      console.error('Error updating idea:', request.error);
      reject(request.error);
    };
  });
}

/**
 * Get a single idea by ID
 * @param {string} id - The idea ID
 * @returns {Promise<Object|undefined>}
 */
export async function getIdea(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const objectStore = transaction.objectStore(STORE_NAME);
    const request = objectStore.get(id);
    
    request.onsuccess = () => {
      resolve(request.result);
    };
    
    request.onerror = () => {
      console.error('Error getting idea:', request.error);
      reject(request.error);
    };
  });
}

/**
 * Get all ideas, sorted by updatedAt (newest first)
 * @returns {Promise<Array>}
 */
export async function getAllIdeas() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const objectStore = transaction.objectStore(STORE_NAME);
    const request = objectStore.getAll();
    
    request.onsuccess = () => {
      const ideas = request.result || [];
      // Sort by updatedAt desc, then createdAt desc
      ideas.sort((a, b) => {
        if (b.updatedAt !== a.updatedAt) {
          return b.updatedAt - a.updatedAt;
        }
        return b.createdAt - a.createdAt;
      });
      resolve(ideas);
    };
    
    request.onerror = () => {
      console.error('Error getting all ideas:', request.error);
      reject(request.error);
    };
  });
}

/**
 * Search ideas by query string (searches title, tags, and all text sections)
 * @param {string} query - The search query
 * @returns {Promise<Array>}
 */
export async function searchIdeas(query) {
  if (!query || query.trim() === '') {
    return getAllIdeas();
  }
  
  const allIdeas = await getAllIdeas();
  const searchLower = query.toLowerCase();
  
  return allIdeas.filter(idea => {
    // Search in title
    if (idea.title.toLowerCase().includes(searchLower)) return true;
    
    // Search in tags
    if (idea.tags.some(tag => tag.toLowerCase().includes(searchLower))) return true;
    
    // Search in all text sections
    if (idea.capture.toLowerCase().includes(searchLower)) return true;
    if (idea.develop.toLowerCase().includes(searchLower)) return true;
    if (idea.query.toLowerCase().includes(searchLower)) return true;
    if (idea.next.toLowerCase().includes(searchLower)) return true;
    
    return false;
  });
}

/**
 * Toggle the status of an idea between 'open' and 'closed'
 * @param {string} id - The idea ID
 * @returns {Promise<Object>}
 */
export async function toggleStatus(id) {
  const idea = await getIdea(id);
  if (!idea) {
    throw new Error(`Idea with id ${id} not found`);
  }
  
  idea.status = idea.status === 'open' ? 'closed' : 'open';
  idea.updatedAt = Date.now();
  
  return updateIdea(idea);
}

// Export for use in app.js
window.DB = {
  initDB,
  addIdea,
  updateIdea,
  getIdea,
  getAllIdeas,
  searchIdeas,
  toggleStatus
};
