import React, { useState, useEffect } from 'react';
import {
  Database,
  Cpu,
  Network,
  Layers,
  Boxes,
  BookOpen,
  FileText,
} from 'lucide-react';
import {
  getGlobalVaultColor,
  VAULT_COLOR_EVENT,
  hexToRgbString,
} from '../../utils/vaultColor';

const getSubjectIcon = (name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes('dbms') || lower.includes('database')) return <Database size={20} />;
  if (lower.includes('operating') || lower.includes('os')) return <Cpu size={20} />;
  if (lower.includes('network') || lower.includes('cn')) return <Network size={20} />;
  if (lower.includes('data structure') || lower.includes('ds') || lower.includes('algorithm')) return <Layers size={20} />;
  if (lower.includes('software') || lower.includes('engineering') || lower.includes('se')) return <Boxes size={20} />;
  return <BookOpen size={20} />;
};

const SubjectCard = ({
  subject,
  onOpenSubject,
  onStudyWithAI,
}) => {
  const [globalVaultColor, setGlobalVaultColorState] = useState(getGlobalVaultColor);

  useEffect(() => {
    const handleColorChange = (e) => {
      setGlobalVaultColorState(e.detail || getGlobalVaultColor());
    };
    window.addEventListener(VAULT_COLOR_EVENT, handleColorChange);
    return () => window.removeEventListener(VAULT_COLOR_EVENT, handleColorChange);
  }, []);

  const topics = subject.topics || [];
  let total = 0;
  let completedCount = 0;
  topics.forEach((top) => {
    if (top.subtopics && top.subtopics.length > 0) {
      total += top.subtopics.length;
      completedCount += top.subtopics.filter((st) => st.completed).length;
    } else {
      total += 1;
      if (top.completed) completedCount += 1;
    }
  });
  const progressPercent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const docCount = subject.documentCount || 0;

  const activeColor = globalVaultColor || subject.color || '#10a37f';
  const customRgb = globalVaultColor ? hexToRgbString(globalVaultColor) : null;

  const actionBarStyle = customRgb
    ? {
        background: `linear-gradient(135deg, rgba(${customRgb}, 0.72) 0%, rgba(${customRgb}, 0.52) 100%), #0d1211`,
        borderTopColor: `rgba(${customRgb}, 0.5)`,
      }
    : undefined;

  const studyBtnStyle = globalVaultColor
    ? { color: globalVaultColor }
    : undefined;

  return (
    <div
      className="subject-card"
      onClick={() => onOpenSubject && onOpenSubject(subject)}
      title={`Click to open ${subject.name} study index & topic progress`}
    >
      {/* Clickable Card Header */}
      <div className="subject-card-header">
        <div className="subject-card-title-group">
          <div
            className="subject-icon-badge"
            style={{
              backgroundColor: `${activeColor}20`,
              color: activeColor,
            }}
          >
            {getSubjectIcon(subject.name)}
          </div>
          <h3 className="subject-name">{subject.name}</h3>
        </div>

        <div className="subject-card-meta">
          <div className="subject-progress-stats">
            <span
              className="subject-progress-percent"
              style={globalVaultColor ? { color: globalVaultColor } : undefined}
            >
              {progressPercent}%
            </span>
            <span className="subject-topics-count">
              {completedCount}/{total} Topics
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="subject-progress-container">
        <div
          className="subject-progress-bar"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: activeColor,
          }}
        />
      </div>

      {/* Action Bar: Document Count & Study with AI Button */}
      <div className="subject-card-action-bar" style={actionBarStyle}>
        <span className="subject-docs-count">
          <FileText size={13} />
          <span>{docCount} {docCount === 1 ? 'doc' : 'docs'}</span>
        </span>

        <button
          type="button"
          className="btn-study-ai"
          style={studyBtnStyle}
          onClick={(e) => {
            e.stopPropagation();
            if (onStudyWithAI) onStudyWithAI(subject.name);
          }}
          title={`Ask AI Assistant about ${subject.name}`}
        >
          <span>Study with AI</span>
        </button>
      </div>
    </div>
  );
};

export default SubjectCard;
