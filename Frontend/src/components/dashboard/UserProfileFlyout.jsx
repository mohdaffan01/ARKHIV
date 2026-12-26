import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  User,
  Shield,
  X,
  LogOut,
  FileText,
  Folder,
  Edit3,
  Pencil,
  KeyRound,
  Key,
  Trash2,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Loader2,
  LayoutDashboard,
  ChevronRight,
  Palette,
  Check,
} from 'lucide-react';
import {
  updateProfileApi,
  changePasswordApi,
  getApiKeyStatusApi,
  saveApiKeyApi,
  deleteApiKeyApi,
} from '../../api/authApi';
import { useTheme } from '../../context/ThemeContext';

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
  const { theme: activeTheme, setTheme, themes } = useTheme();

  // Edit Profile Form State (Name only, no picture)
  const [editName, setEditName] = useState(user?.name || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Change Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Custom Gemini API Key State
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState({
    hasCustomKey: false,
    maskedKey: null,
    serverKeyAvailable: false,
  });
  const [isLoadingApiKey, setIsLoadingApiKey] = useState(false);
  const [isSavingApiKey, setIsSavingApiKey] = useState(false);
  const [apiKeySuccess, setApiKeySuccess] = useState('');
  const [apiKeyError, setApiKeyError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const loadApiKeyStatus = async () => {
    try {
      setIsLoadingApiKey(true);
      const res = await getApiKeyStatusApi();
      setApiKeyStatus({
        hasCustomKey: Boolean(res?.hasCustomKey),
        maskedKey: res?.maskedKey || null,
        serverKeyAvailable: Boolean(res?.serverKeyAvailable),
      });
    } catch (err) {
      setApiKeyError(err.response?.data?.message || 'Could not load API key status.');
    } finally {
      setIsLoadingApiKey(false);
    }
  };

  const switchTab = (nextView) => {
    if (nextView === 'edit') {
      setEditName(user?.name || '');
      setProfileError('');
      setProfileSuccess('');
    } else if (nextView === 'password') {
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      setPasswordError('');
      setPasswordSuccess('');
    } else if (nextView === 'apikeys') {
      setApiKeyInput('');
      setShowApiKey(false);
      setApiKeyError('');
      setApiKeySuccess('');
      loadApiKeyStatus();
    }
    setView(nextView);
  };

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    setApiKeyError('');
    setApiKeySuccess('');

    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setApiKeyError('Please enter your Gemini API key.');
      return;
    }
    if (trimmed.length < 20 || trimmed.length > 256 || /\s/.test(trimmed)) {
      setApiKeyError('Invalid key format. Must be 20–256 characters with no spaces.');
      return;
    }

    try {
      setIsSavingApiKey(true);
      const res = await saveApiKeyApi(trimmed);
      setApiKeyStatus((prev) => ({
        ...prev,
        hasCustomKey: true,
        maskedKey: res?.maskedKey || null,
      }));
      setApiKeyInput('');
      setShowApiKey(false);
      setApiKeySuccess('Gemini API key saved securely!');
    } catch (err) {
      setApiKeyError(err.response?.data?.message || err.message || 'Failed to save API key.');
    } finally {
      setIsSavingApiKey(false);
    }
  };

  const handleRemoveApiKey = async () => {
    setApiKeyError('');
    setApiKeySuccess('');
    try {
      setIsSavingApiKey(true);
      const res = await deleteApiKeyApi();
      setApiKeyStatus({
        hasCustomKey: false,
        maskedKey: null,
        serverKeyAvailable: Boolean(res?.serverKeyAvailable),
      });
      setApiKeyInput('');
      setApiKeySuccess('Custom API key removed. Reverted to server default.');
    } catch (err) {
      setApiKeyError(err.response?.data?.message || err.message || 'Failed to remove API key.');
    } finally {
      setIsSavingApiKey(false);
    }
  };

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!editName.trim()) {
      setProfileError('Full name cannot be empty.');
      return;
    }

    try {
      setIsUpdatingProfile(true);
      const res = await updateProfileApi({
        name: editName.trim(),
      });

      if (onUserUpdate) {
        onUserUpdate({
          ...user,
          name: res?.name || editName.trim(),
        });
      }

      setProfileSuccess('Profile updated successfully!');
      setTimeout(() => {
        setProfileSuccess('');
        setView('overview');
      }, 1100);
    } catch (err) {
      setProfileError(err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Password Update
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    const { currentPassword, newPassword, confirmNewPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      setIsChangingPassword(true);
      await changePasswordApi({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });

      setPasswordSuccess('Password changed successfully!');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });

      setTimeout(() => {
        setPasswordSuccess('');
        setView('overview');
      }, 1300);
    } catch (err) {
      setPasswordError(err.response?.data?.message || err.message || 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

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
              onClick={() => switchTab('overview')}
            >
              <User size={16} />
              <span>Profile Overview</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'edit' ? 'active' : ''}`}
              onClick={() => switchTab('edit')}
            >
              <Edit3 size={16} />
              <span>Edit Profile</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'password' ? 'active' : ''}`}
              onClick={() => switchTab('password')}
            >
              <KeyRound size={16} />
              <span>Security & Password</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'apikeys' ? 'active' : ''}`}
              onClick={() => switchTab('apikeys')}
            >
              <Key size={16} />
              <span>API Keys</span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-item ${view === 'theme' ? 'active' : ''}`}
              onClick={() => switchTab('theme')}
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

          {/* Dashboard Overview CTA */}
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

          {/* Sign Out Button */}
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
          {/* Top Bar */}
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
                    onClick={() => switchTab('edit')}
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

          {/* Scrollable Main Content */}
          <div className="modal-main-scroll-content">
            {view === 'overview' && (
              <div className="profile-modal-section">
                <div className="content-intro-row">
                  <div>
                    <h3 className="tab-heading">Account & Workspace Overview</h3>
                    <p className="tab-subheading">
                      View your study vault statistics and manage your ARKHIV profile settings.
                    </p>
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="profile-modal-stats-grid">
                  <div
                    className="profile-modal-stat-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (onSelectTab) onSelectTab('notes');
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && onSelectTab) {
                        onSelectTab('notes');
                        onClose();
                      }
                    }}
                  >
                    <div className="stat-card-icon docs">
                      <FileText size={18} />
                    </div>
                    <div className="stat-card-info">
                      <span className="stat-card-num">{docCount}</span>
                      <span className="stat-card-label">Uploaded Documents</span>
                    </div>
                    <ChevronRight size={16} className="profile-card-arrow" />
                  </div>

                  <div
                    className="profile-modal-stat-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (onSelectTab) onSelectTab('dashboard');
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && onSelectTab) {
                        onSelectTab('dashboard');
                        onClose();
                      }
                    }}
                  >
                    <div className="stat-card-icon subjects">
                      <Folder size={18} />
                    </div>
                    <div className="stat-card-info">
                      <span className="stat-card-num">{subjectCount}</span>
                      <span className="stat-card-label">Active Subjects</span>
                    </div>
                    <ChevronRight size={16} className="profile-card-arrow" />
                  </div>
                </div>

                {/* Quick Account Actions */}
                <div className="profile-modal-actions-card">
                  <button
                    type="button"
                    className="profile-modal-action-row"
                    onClick={() => switchTab('edit')}
                  >
                    <div className="menu-item-left">
                      <Edit3 size={16} className="menu-item-icon edit" />
                      <div>
                        <span className="action-row-title">Edit Profile</span>
                        <span className="action-row-desc">Update your display name</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="profile-card-arrow" />
                  </button>

                  <button
                    type="button"
                    className="profile-modal-action-row"
                    onClick={() => switchTab('password')}
                  >
                    <div className="menu-item-left">
                      <KeyRound size={16} className="menu-item-icon password" />
                      <div>
                        <span className="action-row-title">Change Password</span>
                        <span className="action-row-desc">Update your account security credentials</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="profile-card-arrow" />
                  </button>
                </div>
              </div>
            )}

            {view === 'edit' && (
              <div className="profile-modal-section">
                <div className="content-intro-row">
                  <div>
                    <h3 className="tab-heading">Edit Profile</h3>
                    <p className="tab-subheading">
                      Update the display name shown across your ARKHIV workspace.
                    </p>
                  </div>
                </div>

                {profileError && (
                  <div className="flyout-alert error">
                    <AlertCircle size={15} />
                    <span>{profileError}</span>
                  </div>
                )}

                {profileSuccess && (
                  <div className="flyout-alert success">
                    <CheckCircle size={15} />
                    <span>{profileSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="profile-modal-form">
                  <div className="form-group">
                    <label htmlFor="modal-edit-name">Full Name</label>
                    <input
                      id="modal-edit-name"
                      type="text"
                      className="flyout-input"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Enter full name"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-email-readonly">Email Address</label>
                    <input
                      id="modal-email-readonly"
                      type="email"
                      className="flyout-input"
                      value={user?.email || ''}
                      disabled
                      style={{ opacity: 0.65, cursor: 'not-allowed' }}
                    />
                  </div>

                  <div className="flyout-form-actions">
                    <button
                      type="button"
                      className="btn-flyout-cancel"
                      onClick={() => switchTab('overview')}
                      disabled={isUpdatingProfile}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-flyout-save"
                      disabled={isUpdatingProfile}
                    >
                      {isUpdatingProfile ? (
                        <>
                          <Loader2 size={14} className="spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save size={14} />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {view === 'theme' && (
              <div className="profile-modal-section">
                <div className="content-intro-row">
                  <div>
                    <h3 className="tab-heading">Appearance & Theme</h3>
                    <p className="tab-subheading">
                      Choose your workspace theme. Changes apply immediately and are saved automatically.
                    </p>
                  </div>
                </div>

                <div className="profile-theme-grid">
                  {themes.map((t) => {
                    const isSelected = activeTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`profile-theme-option-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setTheme(t.id)}
                        aria-pressed={isSelected}
                      >
                        <div className="profile-theme-swatches">
                          {t.swatches.map((hex, idx) => (
                            <span
                              key={idx}
                              className="profile-theme-swatch"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <div className="profile-theme-option-meta">
                          <span className="action-row-title">{t.label}</span>
                          <span className="action-row-desc">{t.description}</span>
                        </div>
                        {isSelected && (
                          <span className="profile-theme-active-check">
                            <Check size={14} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {view === 'password' && (
              <div className="profile-modal-section">
                <div className="content-intro-row">
                  <div>
                    <h3 className="tab-heading">Security & Password</h3>
                    <p className="tab-subheading">
                      Keep your account secure by using a strong password (minimum 8 characters).
                    </p>
                  </div>
                </div>

                {passwordError && (
                  <div className="flyout-alert error">
                    <AlertCircle size={15} />
                    <span>{passwordError}</span>
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flyout-alert success">
                    <CheckCircle size={15} />
                    <span>{passwordSuccess}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="profile-modal-form">
                  <div className="form-group">
                    <label htmlFor="modal-curr-pass">Current Password</label>
                    <div className="password-input-wrapper">
                      <input
                        id="modal-curr-pass"
                        type={showCurrentPassword ? 'text' : 'password'}
                        className="flyout-input"
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                        }
                        placeholder="Enter current password"
                        required
                      />
                      <button
                        type="button"
                        className="btn-password-toggle"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      >
                        {showCurrentPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-new-pass">New Password (min 8 chars)</label>
                    <div className="password-input-wrapper">
                      <input
                        id="modal-new-pass"
                        type={showNewPassword ? 'text' : 'password'}
                        className="flyout-input"
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                        }
                        placeholder="At least 8 characters"
                        required
                      />
                      <button
                        type="button"
                        className="btn-password-toggle"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-confirm-pass">Confirm New Password</label>
                    <input
                      id="modal-confirm-pass"
                      type="password"
                      className="flyout-input"
                      value={passwordForm.confirmNewPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })
                      }
                      placeholder="Re-enter new password"
                      required
                    />
                  </div>

                  <div className="flyout-form-actions">
                    <button
                      type="button"
                      className="btn-flyout-cancel"
                      onClick={() => switchTab('overview')}
                      disabled={isChangingPassword}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-flyout-save"
                      disabled={isChangingPassword}
                    >
                      {isChangingPassword ? (
                        <>
                          <Loader2 size={14} className="spinner" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <KeyRound size={14} />
                          <span>Update Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {view === 'apikeys' && (
              <div className="profile-modal-section">
                <div className="content-intro-row">
                  <div>
                    <h3 className="tab-heading">API Keys</h3>
                    <p className="tab-subheading">
                      Add your own Google Gemini API key to use for AI Chat, Flashcards, Quizzes, and topic extraction.
                    </p>
                  </div>
                </div>

                <div className={`api-key-status-card ${apiKeyStatus.hasCustomKey ? 'custom' : ''}`}>
                  <div className="api-key-status-left">
                    <span className={`api-key-status-dot ${apiKeyStatus.hasCustomKey ? 'active' : ''}`} />
                    <div>
                      <div className="api-key-status-title">
                        {isLoadingApiKey
                          ? 'Checking key status...'
                          : apiKeyStatus.hasCustomKey
                          ? 'Using Your Custom Gemini Key'
                          : apiKeyStatus.serverKeyAvailable
                          ? 'Using Default Server Key'
                          : 'No API Key Configured'}
                      </div>
                      <div className="api-key-status-sub">
                        {apiKeyStatus.hasCustomKey
                          ? `Saved key: ${apiKeyStatus.maskedKey} (encrypted with AES-256-GCM)`
                          : 'Optional — leave empty to use the server default key.'}
                      </div>
                    </div>
                  </div>
                  {apiKeyStatus.hasCustomKey && (
                    <button
                      type="button"
                      className="btn-api-key-remove"
                      onClick={handleRemoveApiKey}
                      disabled={isSavingApiKey}
                      title="Remove custom API key"
                    >
                      <Trash2 size={14} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {apiKeyError && (
                  <div className="flyout-alert error">
                    <AlertCircle size={15} />
                    <span>{apiKeyError}</span>
                  </div>
                )}

                {apiKeySuccess && (
                  <div className="flyout-alert success">
                    <CheckCircle size={15} />
                    <span>{apiKeySuccess}</span>
                  </div>
                )}

                <form onSubmit={handleSaveApiKey} className="profile-modal-form">
                  <div className="form-group">
                    <label htmlFor="modal-gemini-api-key">
                      {apiKeyStatus.hasCustomKey ? 'Replace Gemini API Key' : 'Gemini API Key'}
                    </label>
                    <div className="password-input-wrapper">
                      <input
                        id="modal-gemini-api-key"
                        type={showApiKey ? 'text' : 'password'}
                        className="flyout-input"
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        placeholder="Paste your Gemini API key (AIza...)"
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        className="btn-password-toggle"
                        onClick={() => setShowApiKey(!showApiKey)}
                        aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                      >
                        {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    <p className="api-key-help-text">
                      Get a free key from{' '}
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Google AI Studio
                      </a>
                      . Your key is encrypted before saving in MongoDB and is never shown again in full.
                    </p>
                  </div>

                  <div className="flyout-form-actions">
                    <button
                      type="button"
                      className="btn-flyout-cancel"
                      onClick={() => switchTab('overview')}
                      disabled={isSavingApiKey}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-flyout-save"
                      disabled={isSavingApiKey || !apiKeyInput.trim()}
                    >
                      {isSavingApiKey ? (
                        <>
                          <Loader2 size={14} className="spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save size={14} />
                          <span>Save API Key</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default UserProfileFlyout;
