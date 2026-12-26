import React from 'react';
import { FileText, BookOpen, UploadCloud, FileUp } from 'lucide-react';

const UploadedDocsCard = ({
  documents = [],
  onSelectTab,
  onOpenUpload,
  onOpenDocumentViewer,
}) => {
  return (
    <div className="uploaded-docs-card">
      <div className="docs-card-header">
        <div className="docs-header-left">
          <FileText size={18} className="docs-header-icon" />
          <h3>Uploaded Study Materials</h3>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            className="btn-quick-upload-doc"
            style={{ background: 'transparent', borderColor: 'rgba(255, 255, 255, 0.1)' }}
            onClick={() => {
              if (onSelectTab) onSelectTab('notes');
            }}
            title="Open Notes study vault (/notes)"
          >
            <BookOpen size={14} />
            <span>All Notes</span>
          </button>
          <button type="button" className="btn-quick-upload-doc" onClick={onOpenUpload}>
            <UploadCloud size={14} />
            <span>Upload</span>
          </button>
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="docs-empty-state">
          <UploadCloud size={36} className="empty-upload-icon" />
          <h4 className="empty-upload-title">No Study Materials Uploaded Yet</h4>
          <p className="empty-upload-desc">
            Upload lecture slides, textbooks, or syllabus documents (PDF, DOC, TXT) to empower
            your AI assistant to answer questions directly from them.
          </p>
          <button type="button" className="btn-upload-empty-cta" onClick={onOpenUpload}>
            <FileUp size={16} />
            <span>Upload Your First Document</span>
          </button>
        </div>
      ) : (
        <div className="docs-mini-list">
          {documents.slice(0, 8).map((doc) => (
            <div
              key={doc.id || doc._id}
              className="doc-mini-item"
              onClick={() => {
                if (onOpenDocumentViewer) onOpenDocumentViewer(doc);
              }}
            >
              <div className="doc-mini-icon-wrapper">
                <FileText size={16} />
              </div>
              <div className="doc-mini-info">
                <span className="doc-mini-title" title={doc.title}>
                  {doc.title}
                </span>
                <div className="doc-mini-meta">
                  <span className="doc-mini-subject">{doc.subject}</span>
                  {doc.topic && <span className="doc-mini-topic">• {doc.topic}</span>}
                </div>
              </div>
              <span className={`doc-mini-status status-${doc.processingStatus || 'uploaded'}`}>
                {doc.processingStatus === 'processed' ? 'Indexed' : doc.processingStatus}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UploadedDocsCard;
