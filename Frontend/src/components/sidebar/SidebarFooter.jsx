import React from 'react';
import { User, LogOut, ChevronRight } from 'lucide-react';
import UserProfileFlyout from '../dashboard/UserProfileFlyout';

const SidebarFooter = ({
  user,
  isCollapsed,
  isProfileWindowOpen,
  profileFooterRef,
  docCount,
  subjectCount,
  onToggleProfile,
  onCloseProfile,
  onUserUpdate,
  onLogout,
  onSelectTab,
}) => {
  return (
    <div className="sidebar-user-footer" ref={profileFooterRef}>
      <div
        className={`user-profile-info ${isProfileWindowOpen ? 'active' : ''}`}
        onClick={onToggleProfile}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={isProfileWindowOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleProfile();
          }
        }}
        title="Click to open profile & account details"
      >
        <div className="user-avatar-badge">
          <User size={18} />
        </div>
        {!isCollapsed && (
          <>
            <div className="user-details">
              <span className="user-display-name">{user.name}</span>
              <span className="user-display-email">{user.email}</span>
            </div>
            <ChevronRight
              size={14}
              className={`user-profile-chevron ${isProfileWindowOpen ? 'open' : ''}`}
            />
          </>
        )}
      </div>

      <button className="btn-sidebar-logout" onClick={onLogout} title="Logout">
        <LogOut size={18} />
      </button>

      {isProfileWindowOpen && (
        <UserProfileFlyout
          user={user}
          onClose={onCloseProfile}
          onUserUpdate={onUserUpdate}
          onLogout={onLogout}
          docCount={docCount}
          subjectCount={subjectCount}
          onSelectTab={onSelectTab}
        />
      )}
    </div>
  );
};

export default SidebarFooter;
