import { createContext, useContext, useState, useEffect } from 'react';
import { PROJECTS, NOTIFICATIONS } from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  const [projects, setProjects] = useState(PROJECTS);
  const [notifications, setNotifications] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const stored = localStorage.getItem('cl_user');
    const storedTheme = localStorage.getItem('cl_theme');
    if (stored) setUser(JSON.parse(stored));
    if (storedTheme) setTheme(storedTheme);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('cl_theme', next);
  };

  const login = (userData) => {
    setUser(userData);
    setNotifications(NOTIFICATIONS[userData.role] || []);
    localStorage.setItem('cl_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setNotifications([]);
    localStorage.removeItem('cl_user');
  };

  const addProject = (project) => {
    const newProject = { ...project, id: projects.length + 1, status: 'pending', views: 0, saves: 0, featured: false };
    setProjects(prev => [...prev, newProject]);
    return newProject;
  };

  const updateProjectStatus = (id, status, feedback = '') => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, status, feedback } : p));
  };

  const toggleProjectPrivacy = (id) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, private: !p.private } : p));
  };

  const toggleSave = (id) => {
    setSavedProjects(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const markNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider value={{
      user, login, logout,
      theme, toggleTheme,
      projects, addProject, updateProjectStatus, toggleProjectPrivacy,
      savedProjects, toggleSave,
      notifications, markNotificationsRead, unreadCount,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
