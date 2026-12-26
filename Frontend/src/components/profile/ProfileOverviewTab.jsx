import React from 'react';
import { FileText, Folder, Edit3, KeyRound, ChevronRight } from 'lucide-react';

const ProfileOverviewTab = ({ docCount = 0, subjectCount = 0, onSelectTab, onSwitchTab, onClose }) => {
  return (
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
          onClick={() => onSwitchTab('edit')}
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
          onClick={() => onSwitchTab('password')}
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
  );
};

export default ProfileOverviewTab;
