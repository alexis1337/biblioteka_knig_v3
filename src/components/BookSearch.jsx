// src/components/BookSearch.jsx
import { useState, useEffect } from 'react';
import { searchBooks, getCoverUrl } from '../services/api';
import { STATES } from '../reducers/bookReducer';

export default function BookSearch({ onAddBook, onStateChange }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalFound, setTotalFound] = useState(0);
  const [page, setPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Состояние для фильтров
  const [filters, setFilters] = useState({
    author: '',
    year: '',
    language: ''
  });

  // Сообщаем родительскому компоненту о состоянии поиска
   useEffect(() => {
    if (loading) {
        onStateChange(STATES.SEARCHING, null);
    } else if (error) {
        onStateChange(STATES.ERROR, error);
    } else if (results.length > 0) {
        onStateChange(STATES.SEARCH_RESULTS, null); 
    } else if (hasSearched && results.length === 0 && !loading && !error) {
        onStateChange(STATES.EMPTY, null);
    } else {
        onStateChange(STATES.EMPTY, null);
    }
    }, [loading, error, results, hasSearched, onStateChange]);

  // Сборка поискового запроса с учётом фильтров
  const buildSearchQuery = () => {
    let searchQuery = query;
    
    if (filters.author.trim()) {
      searchQuery += ` author:${filters.author.trim()}`;
    }
    
    if (filters.year.trim()) {
      searchQuery += ` first_publish_year:${filters.year.trim()}`;
    }
    
    if (filters.language) {
      searchQuery += ` language:${filters.language}`;
    }
    
    return searchQuery;
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setHasSearched(true);
    setPage(1);

    try {
      const searchQuery = buildSearchQuery();
      console.log('Search query:', searchQuery);
      
      const data = await searchBooks(searchQuery, 1);
      setResults(data.docs);
      setTotalFound(data.numFound);
    } catch (err) {
      setError('Ошибка при поиске книг');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (newPage) => {
    setLoading(true);
    setPage(newPage);
    
    try {
      const searchQuery = buildSearchQuery();
      const data = await searchBooks(searchQuery, newPage);
      setResults(data.docs);
    } catch (err) {
      setError('Ошибка при загрузке страницы');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = (book) => {
    const newBook = {
      id: Date.now() + Math.random(),
      title: book.title,
      author: book.author_name?.[0] || 'Неизвестный автор',
      year: book.first_publish_year,
      coverId: book.cover_i,
      isbn: book.isbn?.[0],
      language: book.language?.[0],
      fromApi: true
    };
    onAddBook(newBook);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const applyFilters = () => {
    if (hasSearched && query.trim()) {
      handleSearch(new Event('submit'));
    }
  };

  const clearFilters = () => {
    setFilters({
      author: '',
      year: '',
      language: ''
    });
    if (hasSearched && query.trim()) {
      setTimeout(() => handleSearch(new Event('submit')), 0);
    }
  };

  const totalPages = Math.ceil(totalFound / 10);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🔍 Поиск книг в Open Library</h2>
      
      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Введите название книги..."
          style={styles.searchInput}
          required
        />
        <button type="submit" style={styles.searchButton} disabled={loading}>
          {loading ? 'Поиск...' : 'Найти'}
        </button>
      </form>

      {/* Блок фильтров */}
      <div style={styles.filtersContainer}>
        <h3 style={styles.filtersTitle}>📊 Фильтры</h3>
        <div style={styles.filtersGrid}>
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Автор:</label>
            <input
              type="text"
              value={filters.author}
              onChange={(e) => handleFilterChange('author', e.target.value)}
              onBlur={applyFilters}
              placeholder="Фильтр по автору"
              style={styles.filterInput}
              disabled={loading}
            />
          </div>
          
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Год:</label>
            <input
              type="number"
              value={filters.year}
              onChange={(e) => handleFilterChange('year', e.target.value)}
              onBlur={applyFilters}
              placeholder="Год издания"
              style={styles.filterInput}
              disabled={loading}
              min="1000"
              max="2026"
            />
          </div>
          
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Язык:</label>
            <select
              value={filters.language}
              onChange={(e) => {
                handleFilterChange('language', e.target.value);
                setTimeout(applyFilters, 0);
              }}
              style={styles.filterSelect}
              disabled={loading}
            >
              <option value="">Все языки</option>
              <option value="rus">Русский</option>
              <option value="eng">Английский</option>
              <option value="fre">Французский</option>
              <option value="ger">Немецкий</option>
              <option value="spa">Испанский</option>
              <option value="ita">Итальянский</option>
            </select>
          </div>
          
          <button 
            type="button" 
            onClick={clearFilters}
            style={styles.clearFiltersButton}
            disabled={loading || (!filters.author && !filters.year && !filters.language)}
          >
            ✕ Очистить фильтры
          </button>
        </div>
        
        {(filters.author || filters.year || filters.language) && (
          <p style={styles.activeFilters}>
            Активные фильтры: {' '}
            {filters.author && `Автор: ${filters.author}`}
            {filters.author && (filters.year || filters.language) ? ', ' : ''}
            {filters.year && `Год: ${filters.year}`}
            {(filters.author || filters.year) && filters.language ? ', ' : ''}
            {filters.language && `Язык: ${filters.language === 'rus' ? 'Русский' : 
                                              filters.language === 'eng' ? 'Английский' :
                                              filters.language === 'fre' ? 'Французский' :
                                              filters.language === 'ger' ? 'Немецкий' :
                                              filters.language === 'spa' ? 'Испанский' :
                                              filters.language === 'ita' ? 'Итальянский' : filters.language}`}
          </p>
        )}
      </div>

      {error && (
        <div style={styles.error}>
          <div style={styles.errorContent}>
            <strong style={styles.errorTitle}>Ошибка</strong>
            <p style={styles.errorMessage}>{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Загрузка книг...</p>
        </div>
      )}

      {hasSearched && !loading && !error && results.length === 0 && (
        <div style={styles.noResults}>
          <span style={styles.noResultsIcon}>📭</span>
          <p style={styles.noResultsText}>Книги не найдены</p>
          <p style={styles.noResultsHint}>Попробуйте изменить запрос или фильтры</p>
        </div>
      )}

      {results.length > 0 && !loading && (
        <>
          <p style={styles.resultsInfo}>
            Найдено книг: {totalFound} (показано {results.length})
            {(filters.author || filters.year || filters.language) && ' с применёнными фильтрами'}
          </p>
          
          <div style={styles.resultsGrid}>
            {results.map((book, index) => (
              <div key={`${book.key}-${index}`} style={styles.bookCard}>
                {book.cover_i && (
                  <img 
                    src={getCoverUrl(book.cover_i, 'S')} 
                    alt={book.title}
                    style={styles.cover}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                <div style={styles.bookInfo}>
                  <h3 style={styles.bookTitle}>{book.title}</h3>
                  <p style={styles.bookAuthor}>
                    {book.author_name?.join(', ') || 'Неизвестный автор'}
                  </p>
                  {book.first_publish_year && (
                    <p style={styles.bookYear}>Год: {book.first_publish_year}</p>
                  )}
                  {book.language && (
                    <p style={styles.bookLanguage}>
                      Язык: {book.language.includes('rus') ? 'Русский' :
                            book.language.includes('eng') ? 'Английский' :
                            book.language.includes('fre') ? 'Французский' :
                            book.language.includes('ger') ? 'Немецкий' :
                            book.language.includes('spa') ? 'Испанский' :
                            book.language.includes('ita') ? 'Итальянский' : book.language[0]}
                    </p>
                  )}
                  <button 
                    onClick={() => handleAddBook(book)}
                    style={styles.addButton}
                  >
                    Добавить
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div style={styles.pagination}>
              <button 
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1 || loading}
                style={styles.pageButton}
              >
                ← Назад
              </button>
              <span style={styles.pageInfo}>
                Страница {page} из {totalPages}
              </span>
              <button 
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages || loading}
                style={styles.pageButton}
              >
                Вперед →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto 2rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  title: {
    color: '#333',
    marginBottom: '1rem',
  },
  searchForm: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  searchInput: {
    flex: 1,
    padding: '0.8rem',
    border: '2px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    outline: 'none',
    ':focus': {
      borderColor: '#4a6fa5'
    }
  },
  searchButton: {
    padding: '0.8rem 1.5rem',
    backgroundColor: '#4a6fa5',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#3d5a8c'
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    border: '1px solid #e0e0e0',
  },
  filtersTitle: {
    margin: '0 0 1rem 0',
    fontSize: '1.1rem',
    color: '#333',
  },
  filtersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    alignItems: 'end',
  },
  filterItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  filterLabel: {
    fontSize: '0.9rem',
    color: '#666',
    marginBottom: '0.3rem',
  },
  filterInput: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '0.9rem',
    ':disabled': {
      backgroundColor: '#f5f5f5',
      cursor: 'not-allowed'
    }
  },
  filterSelect: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '0.9rem',
    backgroundColor: 'white',
    ':disabled': {
      backgroundColor: '#f5f5f5',
      cursor: 'not-allowed'
    }
  },
  clearFiltersButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#f1f1f1',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    height: 'fit-content',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#e4e4e4'
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  },
  activeFilters: {
    marginTop: '0.8rem',
    padding: '0.5rem',
    backgroundColor: '#e3f2fd',
    borderRadius: '4px',
    fontSize: '0.9rem',
    color: '#1976d2',
  },
  error: {
    padding: '1rem',
    backgroundColor: '#ffebee',
    color: '#c62828',
    borderRadius: '4px',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.8rem',
    border: '1px solid #ef9a9a',
  },
  errorIcon: {
    fontSize: '1.5rem',
  },
  errorContent: {
    flex: 1,
  },
  errorTitle: {
    display: 'block',
    fontSize: '1rem',
    marginBottom: '0.3rem',
  },
  errorMessage: {
    margin: 0,
    fontSize: '0.9rem',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    color: '#666',
  },
  spinner: {
    width: '40px',
    height: '40px',
    margin: '0 auto 1rem',
    border: '3px solid #f3f3f3',
    borderTop: '3px solid #4a6fa5',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    margin: 0,
    color: '#666',
  },
  noResults: {
    padding: '2rem',
    textAlign: 'center',
    color: '#666',
    backgroundColor: '#f1f1f1',
    borderRadius: '4px',
  },
  noResultsIcon: {
    fontSize: '3rem',
    display: 'block',
    marginBottom: '1rem',
  },
  noResultsText: {
    fontSize: '1.2rem',
    margin: '0 0 0.5rem',
  },
  noResultsHint: {
    margin: 0,
    color: '#999',
  },
  resultsInfo: {
    color: '#666',
    marginBottom: '1rem',
  },
  resultsGrid: {
    display: 'grid',
    gap: '1rem',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  },
  bookCard: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    ':hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 8px rgba(0,0,0,0.15)'
    }
  },
  cover: {
    width: '60px',
    height: '90px',
    objectFit: 'cover',
    borderRadius: '4px',
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    margin: '0 0 0.5rem',
    fontSize: '1.1rem',
    color: '#333',
  },
  bookAuthor: {
    margin: '0 0 0.5rem',
    color: '#666',
    fontSize: '0.9rem',
  },
  bookYear: {
    margin: '0 0 0.3rem',
    color: '#999',
    fontSize: '0.8rem',
  },
  bookLanguage: {
    margin: '0 0 0.5rem',
    color: '#999',
    fontSize: '0.8rem',
    fontStyle: 'italic',
  },
  addButton: {
    padding: '0.4rem 0.8rem',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#45a049'
    }
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '2rem',
  },
  pageButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#f1f1f1',
    border: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    ':hover:not(:disabled)': {
      backgroundColor: '#e4e4e4'
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  },
  pageInfo: {
    color: '#666',
  },
};