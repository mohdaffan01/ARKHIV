import React from 'react';
import { Folder, FileText, Eye, Trash2, Loader2, Upload, ChevronDown } from 'lucide-react';

const SidebarDocsTree = ({
  documents,
  documentsByFolder,
  isDocsExpanded,
  isLoadingDocs,
  isDeletingDoc,
  docToDelete,
  onToggleDocsExpanded,
  onOpenViewer,
  onRequestDelete,
  onOpenUpload,
}) => {
  return (
    <div className="sidebar-content-section">
      <div
        className="sidebar-docs-header"
        onClick={onToggleDocsExpanded}
        role="button"
        tabIndex={0}
        aria-expanded={isDocsExpanded}
        title={isDocsExpanded ? 'Click to collapse documents' : 'Click to view documents'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleDocsExpanded();
          }
        }}
      >
        <div className="sidebar-docs-title-row">
          <span className="sidebar-docs-title">Documents</span>
          {documents.length > 0 && (
            <span className="content-count-badge">{documents.length}</span>
          )}
          <div className="sidebar-docs-arrow-badge">
            <ChevronDown
              size={14}
              className={`sidebar-docs-toggle-arrow ${isDocsExpanded ? 'expanded' : ''}`}
            />
          </div>
        </div>
      </div>

      {isDocsExpanded && (
        <div className="content-list">
          {isLoadingDocs ? (
            <div className="content-loading-state">Loading files...</div>
          ) : documents.length === 0 ? (
            <div className="empty-content-state">
              <Folder size={24} className="empty-icon" />
              <p>No documents uploaded yet.</p>
            </div>
          ) : (
            documentsByFolder.map(({ folder, items }) => (
              <section className="content-folder-group" key={folder}>
                <div className="content-folder-heading" title={`Folder: ${folder}`}>
                  <Folder size={13} className="folder-icon" />
                  <span className="content-folder-name">{folder}</span>
                  <span className="content-folder-count">{items.length}</span>
                </div>
                <div className="content-folder-items">
                  {items.map((item) => {
                    const docId = item._id || item.id;
                    const isDeleting =
                      isDeletingDoc && (docToDelete?._id || docToDelete?.id) === docId;
                    const isDiffSubject =
                      item.subject &&
                      item.subject.trim().toLowerCase() !== folder.trim().toLowerCase();

                    return (
                      <div
                        key={docId}
                        className="content-item"
                        title={`Click to view ${item.title}`}
                        onClick={() => onOpenViewer(item)}
                      >
                        <FileText size={14} className="content-icon" />
                        <div className="content-item-info">
                          <span className="content-title">{item.title}</span>
                          {isDiffSubject && (
                            <span className="content-subject-badge">{item.subject}</span>
                          )}
                          {item.processingStatus === 'processing' && (
                            <span className="doc-processing-pill">
                              <Loader2 size={10} className="spinner" /> Processing...
                            </span>
                          )}
                        </div>

                        <div className="content-item-actions">
                          <button
                            type="button"
                            className="btn-view-doc"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenViewer(item);
                            }}
                            title="View Document"
                          >
                            <Eye size={13} />
                          </button>

                          <button
                            type="button"
                            className="btn-delete-doc"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRequestDelete(item);
                            }}
                            title="Delete Document"
                            disabled={isDeleting}
                          >
                            {isDeleting ? (
                              <Loader2 size={13} className="spinner" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      <button className="btn-upload-content" onClick={onOpenUpload}>
        <Upload size={16} />
        <span>Upload Content</span>
      </button>
    </div>
  );
};

export default SidebarDocsTree;
