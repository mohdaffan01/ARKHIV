import React from 'react';
import {
  Plus,
  FileText,
  Upload,
  LayoutDashboard,
  Layers,
  HelpCircle,
  MessageSquare,
  PanelLeftClose,
} from 'lucide-react';

const SidebarNav = ({
  isCollapsed,
  activeTab,
  documentsCount,
  onToggleCollapsed,
  onNewChat,
  onSelectTab,
  onCloseMobile,
  onOpenUpload,
}) => {
  return (
    <div className="sidebar-top">
      <div
        className="sidebar-brand"
        onClick={onToggleCollapsed}
        title={isCollapsed ? 'Click to expand sidebar' : 'Click to collapse sidebar'}
        role="button"
        tabIndex={0}
        style={{ cursor: 'pointer' }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleCollapsed();
          }
        }}
      >
        <div className="brand-logo-icon" style={{ cursor: 'pointer' }}>
          <img
            src="/logo-128.png"
            alt="ARKHIV Logo"
            style={{ width: 22, height: 22, objectFit: 'contain', display: 'block', cursor: 'pointer' }}
          />
        </div>
        {!isCollapsed && (
          <>
            <span className="brand-name">ARKHIV</span>
            <button
              type="button"
              className="btn-sidebar-collapse-toggle"
              title="Collapse sidebar"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapsed();
              }}
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose size={16} />
            </button>
          </>
        )}
      </div>

      {/* 1. New Chat */}
      <button
        type="button"
        className="btn-new-chat"
        onClick={() => {
          if (onNewChat) onNewChat();
          onCloseMobile();
        }}
        title="Start a new chat session"
      >
        <Plus size={18} />
        {!isCollapsed && <span>New Chat</span>}
      </button>

      {/* 2. Chat */}
      <button
        type="button"
        className={`btn-sidebar-nav ${activeTab === 'chat' ? 'active' : ''}`}
        onClick={() => {
          if (onSelectTab) onSelectTab('chat');
          onCloseMobile();
        }}
        title="Open active chat"
      >
        <MessageSquare size={18} />
        {!isCollapsed && <span>Chat</span>}
      </button>

      {/* 3. Dashboard */}
      <button
        type="button"
        className={`btn-sidebar-nav ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => {
          if (onSelectTab) onSelectTab('dashboard');
          onCloseMobile();
        }}
        title="View Dashboard overview"
      >
        <LayoutDashboard size={18} />
        {!isCollapsed && <span>Dashboard</span>}
      </button>

      {/* 4. Notes */}
      <button
        type="button"
        className={`btn-sidebar-nav ${activeTab === 'notes' ? 'active' : ''}`}
        onClick={() => {
          if (onSelectTab) onSelectTab('notes');
          onCloseMobile();
        }}
        title="View study notes and materials"
      >
        <FileText size={18} />
        {!isCollapsed && <span>Notes</span>}
      </button>

      {/* Quick Modules: Quiz & Flashcards */}
      <div className="sidebar-action-grid">
        <button
          type="button"
          className={`btn-sidebar-square btn-quiz-nav ${activeTab === 'quiz' ? 'active' : ''}`}
          title="Practice AI Quizzes & Assessments"
          onClick={() => {
            if (onSelectTab) onSelectTab('quiz');
            onCloseMobile();
          }}
        >
          <HelpCircle size={18} />
          {!isCollapsed && <span>Quiz</span>}
        </button>

        <button
          type="button"
          className={`btn-sidebar-square btn-flashcards-nav ${activeTab === 'flashcards' ? 'active' : ''}`}
          title="Study & Revise Flashcards"
          onClick={() => {
            if (onSelectTab) onSelectTab('flashcards');
            onCloseMobile();
          }}
        >
          <Layers size={18} />
          {!isCollapsed && <span>Flashcards</span>}
        </button>
      </div>

      {/* Collapsed Mini-Rail Upload */}
      {isCollapsed && (
        <button
          type="button"
          className="btn-upload-content-collapsed"
          onClick={onOpenUpload}
          title={`Upload Content • ${documentsCount} docs uploaded`}
        >
          <Upload size={18} />
        </button>
      )}
    </div>
  );
};

export default SidebarNav;
