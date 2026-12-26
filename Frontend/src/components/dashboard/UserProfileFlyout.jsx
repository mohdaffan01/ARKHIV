import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  User,
  Shield,
  X,
  LogOut,
  Edit3,
  Pencil,
  KeyRound,
  Key,
  LayoutDashboard,
  Palette,
} from 'lucide-react';
import ProfileOverviewTab from '../profile/ProfileOverviewTab';
import EditProfileTab from '../profile/EditProfileTab';
import SecurityPasswordTab from '../profile/SecurityPasswordTab';
import ApiKeysTab from '../profile/ApiKeysTab';
import ThemeTab from '../profile/ThemeTab';

const UserProfileFlyout = ({
  user,
  onClose,
  onUserUpdate,
  onLogout,
  docCount = 0,
  subjectCount = 0,
  onSelectTab,
}) => {
  const [view, setView] = useState('overview'); // 'overview' | 'edit' | 'password' | 'apikeys' | 'theme'

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const modalContent = (
    <div
      className="subject-modal-backdrop profile-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Profile Settings"
      onClick={onClose}
    >
      <div
        className="subject-modal-dialog profile-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Navigation Sidebar */}
        <div className="subject-modal-sidebar">
          <div className="sidebar-section-title">ACCOUNT & PROFILE</div>

          <nav className="sidebar-nav-list">
            <button
              type="button"
              className={`sidebar-nav-item ${view === 'overview' ? 'active' : ''}`}
              onClick={() => setView('overview')}
            >
              <User size={16} />
              <span>Profile Overview</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'edit' ? 'active' : ''}`}
              onClick={() => setView('edit')}
            >
              <Edit3 size={16} />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'password' ? 'active' : ''}`}
              onClick={() => setView('password')}
            >
              <KeyRound size={16} />
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'apikeys' ? 'active' : ''}`}
              onClick={() => setView('apikeys')}
            >
              <Key size={16} />
              <span>API Keys</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'theme' ? 'active' : ''}`}
              onClick={() => setView('theme')}
            >
              <Palette size={16} />
              <span>Theme</span>
            </button>
          </nav>

          {/* Workspace Summary Box */}
          <div className="sidebar-progress-box">
            <div className="box-header">
              <span className="box-title">Workspace</span>
              <span className="box-percent">Active</span>
            </div>
            <span className="box-subtext">
              {docCount} {docCount === 1 ? 'document' : 'documents'} • {subjectCount}{' '}
              {subjectCount === 1 ? 'subject' : 'subjects'}
            </span>
          </div>

          <button
            type="button"
            className="sidebar-ai-cta"
            onClick={() => {
              if (onSelectTab) onSelectTab('dashboard');
              onClose();
            }}
          >
            <LayoutDashboard size={14} />
            <span>Dashboard Overview</span>
          </button>

          <button
            type="button"
            className="sidebar-delete-subject-btn"
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            <LogOut size={14} />
            <span>Sign Out of Account</span>
          </button>
        </div>

        {/* Right Main Content Panel */}
        <div className="subject-modal-main">
          <div className="modal-main-topbar">
            <div className="main-subject-title-row">
              <div
                className="main-subject-icon-box"
                style={{
                  backgroundColor: 'rgba(var(--accent-rgb), 0.16)',
                  color: 'var(--accent-green)',
                }}
              >
                <User size={20} />
              </div>

              <div className="main-title-meta">
                <div className="main-title-heading-row">
                  <h2>{user?.name || 'Student'}</h2>
                  <button
                    type="button"
                    className="btn-edit-subject-title"
                    onClick={() => setView('edit')}
                    title="Edit display name"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
                <div className="subject-stat-line">
                  <span className="stat-highlight" style={{ color: 'var(--accent-green)' }}>
                    <Shield size={12} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
                    {user?.role || 'Student'}
                  </span>
                  <span className="stat-dot">•</span>
                  <span>{user?.email}</span>
                  <span className="stat-dot">•</span>
                  <span>Active</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="btn-modal-close-icon"
              onClick={onClose}
              aria-label="Close account modal"
              title="Close (Esc)"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-main-scroll-content">
            {view === 'overview' && (
              <ProfileOverviewTab
                docCount={docCount}
                subjectCount={subjectCount}
                onSelectTab={onSelectTab}
                onSwitchTab={setView}
                onClose={onClose}
              />
            )}
            {view === 'edit' && (
              <EditProfileTab
                user={user}
                onUserUpdate={onUserUpdate}
                onCancel={() => setView('overview')}
                onSuccessReturn={() => setView('overview')}
              />
            )}
            {view === 'password' && (
              <SecurityPasswordTab
                onCancel={() => setView('overview')}
                onSuccessReturn={() => setView('overview')}
              />
            )}
            {view === 'apikeys' && <ApiKeysTab onCancel={() => setView('overview')} />}
            {view === 'theme' && <ThemeTab />}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default UserProfileFlyout;
