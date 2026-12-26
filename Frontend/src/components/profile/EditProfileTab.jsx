import React, { useState } from 'react';
import { Save, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { updateProfileApi } from '../../api/authApi';

const EditProfileTab = ({ user, onUserUpdate, onCancel, onSuccessReturn }) => {
  const [editName, setEditName] = useState(user?.name || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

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
        if (onSuccessReturn) onSuccessReturn();
      }, 1100);
    } catch (err) {
      setProfileError(err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  return (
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
            onClick={onCancel}
            disabled={isUpdatingProfile}
          >
            Cancel
          </button>
          <button type="submit" className="btn-flyout-save" disabled={isUpdatingProfile}>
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
  );
};

export default EditProfileTab;
