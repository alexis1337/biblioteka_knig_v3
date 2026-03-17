import { useReducer, useEffect, useState } from 'react';
import Header from './components/Header';
import AddBookForm from './components/AddBookForm';
import SearchBar from './components/SearchBar';
import BookList from './components/BookList';
import BookSearch from './components/BookSearch';
import StateIndicator from './components/StateIndicator';
import Notification from './components/Notification';
import Tabs from './components/Tabs';
import { bookReducer, initialState, ACTIONS, STATES } from './reducers/bookReducer';

function App() {
  // Загружаем начальное состояние из localStorage
  const [state, dispatch] = useReducer(bookReducer, initialState, (initial) => {
    const savedBooks = localStorage.getItem('books');
    if (savedBooks) {
      const books = JSON.parse(savedBooks);
      return {
        ...initial,
        books: books,
        filteredBooks: books,
        currentState: books.length > 0 ? STATES.FILLED : STATES.EMPTY
      };
    }
    return initial;
  });

  const [activeTab, setActiveTab] = useState('myBooks'); // 'myBooks' или 'search'
  
  // Состояние для поиска в Open Library
  const [searchState, setSearchState] = useState({
    currentState: STATES.EMPTY,
    error: null
  });

  // Эффект для сохранения книг в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('books', JSON.stringify(state.books));
    console.log('Текущее состояние приложения:', state.currentState);
  }, [state.books, state.currentState]);

  // Эффект для обработки состояния "книга добавлена"
  useEffect(() => {
    if (state.currentState === STATES.BOOK_ADDED) {
      // Через 2 секунды автоматически переходим в состояние FILLED
      const timer = setTimeout(() => {
        dispatch({ type: ACTIONS.AUTO_ADVANCE });
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [state.currentState]);

  // Эффект для автоматического скрытия уведомления
  useEffect(() => {
    if (state.notification) {
      const timer = setTimeout(() => {
        dispatch({ type: ACTIONS.HIDE_NOTIFICATION });
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [state.notification]);

  // Обработчики событий
  const handleChangeTitle = (value) => {
    dispatch({ type: ACTIONS.CHANGE_TITLE, payload: value });
  };

  const handleChangeAuthor = (value) => {
    dispatch({ type: ACTIONS.CHANGE_AUTHOR, payload: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Сначала проверяем валидацию
    dispatch({ type: ACTIONS.SUBMIT_FORM });
    
    // Если нет ошибки после валидации, добавляем книгу
    if (state.formData.title.trim() && state.formData.author.trim()) {
      dispatch({ type: ACTIONS.SUBMIT_SUCCESS });
    }
  };

  const handleDeleteBook = (id) => {
    dispatch({ type: ACTIONS.DELETE_BOOK, payload: id });
  };

  const handleSearch = (term) => {
    dispatch({ type: ACTIONS.SEARCH, payload: term });
  };

  const handleClearAll = () => {
    if (window.confirm('Вы уверены, что хотите удалить все книги?')) {
      // Удаляем все книги через редюсер
      state.books.forEach(book => {
        dispatch({ type: ACTIONS.DELETE_BOOK, payload: book.id });
      });
    }
  };

  // Обработчик добавления книги из поиска
  const handleAddBookFromSearch = (book) => {
    dispatch({ type: ACTIONS.ADD_BOOK, payload: book });
  };

  // Обработчик изменения состояния поиска
  const handleSearchStateChange = (newState, errorMessage = null) => {
    console.log('Search state changed:', newState, errorMessage);
    setSearchState({
      currentState: newState,
      error: errorMessage
    });
  };

  // Определяем, какое состояние показывать в зависимости от активной вкладки
  const getCurrentState = () => {
    if (activeTab === 'myBooks') {
      return state.currentState;
    } else {
      return searchState.currentState;
    }
  };

  // Определяем, какую ошибку показывать
  const getCurrentError = () => {
    if (activeTab === 'myBooks') {
      return state.error;
    } else {
      return searchState.error;
    }
  };

  // Определяем, какие книги показывать (с учётом поиска)
  const displayedBooks = state.searchTerm ? state.filteredBooks : state.books;

  return (
    <div style={styles.app}>
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      
      <Header />
      
      {/* Уведомление */}
      {state.notification && (
        <Notification 
          message={state.notification} 
          onClose={() => dispatch({ type: ACTIONS.HIDE_NOTIFICATION })}
        />
      )}
      
      {/* Индикатор текущего состояния - теперь используем getCurrentState() */}
      <StateIndicator state={getCurrentState()} error={getCurrentError()} />
      
      {/* Вкладки: Мои книги / Поиск в Open Library */}
      <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      {activeTab === 'myBooks' ? (
        <>
          {/* Форма добавления с поддержкой событий */}
          <AddBookForm
            title={state.formData.title}
            author={state.formData.author}
            onChangeTitle={handleChangeTitle}
            onChangeAuthor={handleChangeAuthor}
            onSubmit={handleSubmit}
            error={state.error}
          />
          
          {/* Поиск по локальной библиотеке */}
          <SearchBar
            onSearch={handleSearch}
            searchTerm={state.searchTerm}
          />
          
          {/* Список книг */}
          <BookList
            books={displayedBooks}
            onDelete={handleDeleteBook}
            onClearAll={handleClearAll}
            totalBooks={state.books.length}
            searchTerm={state.searchTerm}
          />
        </>
      ) : (
        /* Поиск в Open Library */
        <BookSearch 
          onAddBook={handleAddBookFromSearch}
          onStateChange={handleSearchStateChange}
        />
      )}
    </div>
  );
}

const styles = {
  app: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: '1000px',
    margin: '0 auto',      
    padding: '0 1rem',     
    position: 'relative'
  }
};

export default App;