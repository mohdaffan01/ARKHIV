import React from 'react';
import { Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeTab = () => {
  const { theme: activeTheme, setTheme, themes } = useTheme();

  return (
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
  );
};

export default ThemeTab;
