// src/services/api.js
const API_BASE_URL = 'https://openlibrary.org';

export const searchBooks = async (query, page = 1, limit = 10) => {
  if (!query.trim()) {
    return { docs: [], numFound: 0 };
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/search.json?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching books:', error);
    throw error;
  }
};

export const getBookDetails = async (olid) => {
  try {
    const response = await fetch(`${API_BASE_URL}${olid}.json`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching book details:', error);
    throw error;
  }
};

// Формирование URL обложки
export const getCoverUrl = (coverId, size = 'M') => {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
};

// Формирование URL обложки по ISBN
export const getCoverUrlByIsbn = (isbn, size = 'M') => {
  if (!isbn) return null;
  return `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg`;
};