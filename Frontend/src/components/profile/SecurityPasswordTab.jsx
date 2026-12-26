import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { changePasswordApi } from '../../api/authApi';

const SecurityPasswordTab = ({ onCancel, onSuccessReturn }) => {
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
        if (onSuccessReturn) onSuccessReturn();
      }, 1300);
    } catch (err) {
      setPasswordError(err.response?.data?.message || err.message || 'Failed to update password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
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
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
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
            onClick={onCancel}
            disabled={isChangingPassword}
          >
            Cancel
          </button>
          <button type="submit" className="btn-flyout-save" disabled={isChangingPassword}>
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
  );
};

export default SecurityPasswordTab;
