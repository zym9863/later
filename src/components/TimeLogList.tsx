import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiBookOpen, FiInbox, FiSearch } from 'react-icons/fi';
import { TimeLogEntry as TimeLogEntryType } from '../types';
import { TimeLogEntry } from './TimeLogEntry';
import { getAllEntries, deleteEntry } from '../utils/storage';
import { debounce } from '../utils/helpers';
import './TimeLogList.css';

interface TimeLogListProps {
  onEdit: (id: string) => void;
  onView: (id: string) => void;
  onCreateNew: () => void;
}

export function TimeLogList({ onEdit, onView, onCreateNew }: TimeLogListProps) {
  const [entries, setEntries] = useState<TimeLogEntryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEntries, setFilteredEntries] = useState<TimeLogEntryType[]>([]);

  // Load entries when component mounts
  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    setLoading(true);
    try {
      const loadedEntries = getAllEntries();
      // Sort by date, newest first
      loadedEntries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setEntries(loadedEntries);
      setFilteredEntries(loadedEntries);
    } catch (error) {
      console.error('Failed to load entries:', error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search handler
  const handleSearch = useCallback(
    debounce((term: string) => {
      if (!term.trim()) {
        setFilteredEntries(entries);
        return;
      }

      const filtered = entries.filter(entry =>
        entry.title.toLowerCase().includes(term.toLowerCase()) ||
        entry.content.toLowerCase().includes(term.toLowerCase())
      );
      setFilteredEntries(filtered);
    }, 300),
    [entries]
  );

  // Update search term and trigger debounced search
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    handleSearch(term);
  };

  const handleDelete = (id: string) => {
    const success = deleteEntry(id);
    if (success) {
      setEntries(entries.filter(entry => entry.id !== id));
    } else {
      alert('删除失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div className="time-log-list">
      <div className="time-log-list-header">
        <h2>
          <FiBookOpen className="icon" />
          时光记录
        </h2>
        <button className="create-button" onClick={onCreateNew}>
          <FiPlus />
          新建记录
        </button>
      </div>

      {/* Search Input */}
      <div className="search-container">
        <FiSearch className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="搜索记录..."
          value={searchTerm}
          onChange={handleSearchChange}
        />
      </div>

      {/* Entries Display */}
      {filteredEntries.length === 0 ? (
        <div className="no-entries">
          <FiInbox className="empty-icon" />
          {searchTerm.trim() ? (
            <p>未找到相关记录。请尝试其他关键词。</p>
          ) : (
            <p>还没有记录，点击"新建记录"开始记录你的时光吧！</p>
          )}
        </div>
      ) : (
        <div className="entries-container">
          {filteredEntries.map(entry => (
            <TimeLogEntry
              key={entry.id}
              entry={entry}
              onEdit={onEdit}
              onDelete={handleDelete}
              onClick={onView}
            />
          ))}
        </div>
      )}
    </div>
  );
}
