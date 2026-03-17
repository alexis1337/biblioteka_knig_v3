// src/components/Tabs.jsx
export default function Tabs({ activeTab, onTabChange }) {
  return (
    <div style={styles.tabs}>
      <button
        style={{
          ...styles.tab,
          ...(activeTab === 'myBooks' ? styles.activeTab : {})
        }}
        onClick={() => onTabChange('myBooks')}
      >
        Мои книги
      </button>
      <button
        style={{
          ...styles.tab,
          ...(activeTab === 'search' ? styles.activeTab : {})
        }}
        onClick={() => onTabChange('search')}
      >
        Поиск в Open Library
      </button>
    </div>
  );
}

const styles = {
  tabs: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
    borderBottom: '2px solid #ddd',
    paddingBottom: '0.5rem',
  },
  tab: {
    padding: '0.5rem 1rem',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.1rem',
    color: '#666',
    transition: 'all 0.3s',
  },
  activeTab: {
    color: '#4a6fa5',
    borderBottom: '3px solid #4a6fa5',
    fontWeight: 'bold',
  },
};