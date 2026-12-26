import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import SidebarNav from '../components/sidebar/SidebarNav';
import SidebarDocsTree from '../components/sidebar/SidebarDocsTree';
import SidebarFooter from '../components/sidebar/SidebarFooter';
import UploadModal from '../components/dashboard/UploadModal';
import DocumentViewerModal from '../components/dashboard/DocumentViewerModal';
import DeleteConfirmModal from '../components/dashboard/DeleteConfirmModal';
import { getMyDocumentsApi, deleteDocumentApi } from '../api/documentApi';
import { getMeApi } from '../api/authApi';

const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 520;
const DEFAULT_SIDEBAR_WIDTH = 260;

/**
 * SidebarLayout - Dedicated layout shell owning all sidebar UI,
 * collapse/resize persistence, mobile drawer, document tree, and sidebar modals.
 */
const SidebarLayout = ({ onNewChat, activeTab = 'chat', onSelectTab }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);
  const [isDeletingDoc, setIsDeletingDoc] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isProfileWindowOpen, setIsProfileWindowOpen] = useState(false);
  const profileFooterRef = useRef(null);
  const navigate = useNavigate();

  const [isDocsExpanded, setIsDocsExpanded] = useState(() => {
    try {
      const saved = localStorage.getItem('arkhiv_sidebar_docs_expanded');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('arkhiv_sidebar_collapsed');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const [sidebarWidth, setSidebarWidth] = useState(() => {
    try {
      const saved = localStorage.getItem('arkhiv_sidebar_width');
      const parsed = parseInt(saved, 10);
      return !isNaN(parsed) && parsed >= MIN_SIDEBAR_WIDTH && parsed <= MAX_SIDEBAR_WIDTH
        ? parsed
        : DEFAULT_SIDEBAR_WIDTH;
    } catch {
      return DEFAULT_SIDEBAR_WIDTH;
    }
  });
  const [isResizing, setIsResizing] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : { name: 'Student', email: 'user@example.com' };
    } catch {
      return { name: 'Student', email: 'user@example.com' };
    }
  });

  const toggleDocsExpanded = () => {
    setIsDocsExpanded((prev) => {
      const next = !prev;
      localStorage.setItem('arkhiv_sidebar_docs_expanded', String(next));
      return next;
    });
  };

  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('arkhiv_sidebar_collapsed', String(next));
      return next;
    });
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e) => {
      setSidebarWidth(Math.min(Math.max(e.clientX, MIN_SIDEBAR_WIDTH), MAX_SIDEBAR_WIDTH));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.classList.remove('resizing-sidebar');
      setSidebarWidth((current) => {
        localStorage.setItem('arkhiv_sidebar_width', String(current));
        return current;
      });
    };

    document.body.classList.add('resizing-sidebar');
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.classList.remove('resizing-sidebar');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  useEffect(() => {
    const fetchLatestUser = async () => {
      try {
        if (!localStorage.getItem('token')) return;
        const fresh = await getMeApi();
        if (fresh) {
          setUser((prev) => {
            const merged = { ...prev, ...fresh };
            localStorage.setItem('user', JSON.stringify(merged));
            return merged;
          });
        }
      } catch {
        // Keep localStorage fallback
      }
    };
    fetchLatestUser();

    const handleUserUpdated = (e) => {
      if (e.detail) setUser(e.detail);
    };
    window.addEventListener('arkhiv:user-updated', handleUserUpdated);
    return () => window.removeEventListener('arkhiv:user-updated', handleUserUpdated);
  }, []);

  useEffect(() => {
    if (!isProfileWindowOpen) return;
    const handleClickOutside = (e) => {
      if (e.target.closest?.('.profile-modal-backdrop')) return;
      if (profileFooterRef.current && !profileFooterRef.current.contains(e.target)) {
        setIsProfileWindowOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsProfileWindowOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileWindowOpen]);

  const fetchDocuments = async (showLoading = true) => {
    try {
      if (showLoading) setIsLoadingDocs(true);
      const res = await getMyDocumentsApi();
      if (res?.documents) setDocuments(res.documents);
    } catch (err) {
      console.warn('Could not fetch uploaded documents:', err.message);
    } finally {
      if (showLoading) setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();

    const handleDocUploaded = (event) => {
      const newDoc = event.detail;
      if (newDoc) {
        setDocuments((prev) => {
          const docId = newDoc._id || newDoc.id;
          return prev.some((d) => (d._id || d.id) === docId) ? prev : [newDoc, ...prev];
        });
      }
      fetchDocuments(false);
    };
    const handleDocDeleted = (event) => {
      const deletedId = event.detail?.id;
      if (deletedId) {
        setDocuments((prev) => prev.filter((d) => (d._id || d.id) !== deletedId));
      }
      fetchDocuments(false);
    };
    const handleRefresh = () => fetchDocuments(false);

    window.addEventListener('arkhiv:document-uploaded', handleDocUploaded);
    window.addEventListener('arkhiv:document-deleted', handleDocDeleted);
    window.addEventListener('arkhiv:refresh-dashboard', handleRefresh);
    return () => {
      window.removeEventListener('arkhiv:document-uploaded', handleDocUploaded);
      window.removeEventListener('arkhiv:document-deleted', handleDocDeleted);
      window.removeEventListener('arkhiv:refresh-dashboard', handleRefresh);
    };
  }, []);

  useEffect(() => {
    if (!documents.some((doc) => doc.processingStatus === 'processing')) return;
    const intervalId = setInterval(() => fetchDocuments(false), 2500);
    return () => clearInterval(intervalId);
  }, [documents]);

  const folders = [...new Set(documents.map((item) => item.folder?.trim() || 'General'))].sort(
    (a, b) => a.localeCompare(b)
  );
  const existingSubjectNames = [
    ...new Set(documents.map((item) => item.subject?.trim()).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b));
  const documentsByFolder = folders.map((folder) => ({
    folder,
    items: documents.filter((item) => (item.folder?.trim() || 'General') === folder),
  }));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    sessionStorage.removeItem('arkhiv_active_chat_messages');
    navigate('/');
  };

  const handleUploadSuccess = (uploadedDoc) => {
    if (uploadedDoc) {
      setDocuments((prev) => {
        const docId = uploadedDoc._id || uploadedDoc.id;
        return prev.some((d) => (d._id || d.id) === docId) ? prev : [uploadedDoc, ...prev];
      });
      setIsDocsExpanded(true);
      localStorage.setItem('arkhiv_sidebar_docs_expanded', 'true');
    }
    fetchDocuments(false);
  };

  const handleConfirmDeleteDoc = async () => {
    if (!docToDelete) return;
    const docId = docToDelete._id || docToDelete.id;
    try {
      setIsDeletingDoc(true);
      await deleteDocumentApi(docId);
      setDocuments((prev) => prev.filter((d) => (d._id || d.id) !== docId));
      window.dispatchEvent(new CustomEvent('arkhiv:document-deleted', { detail: { id: docId } }));
      setDocToDelete(null);
    } catch (err) {
      console.error('Delete doc error:', err);
      alert(err.response?.data?.message || 'Could not delete document.');
    } finally {
      setIsDeletingDoc(false);
    }
  };

  return (
    <>
      <button
        className="mobile-menu-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {isOpen && <div className="sidebar-backdrop" onClick={() => setIsOpen(false)} />}

      <aside
        className={`chat-sidebar ${isCollapsed ? 'collapsed' : ''} ${isOpen ? 'open' : ''} ${isResizing ? 'resizing' : ''}`}
        style={!isOpen ? { width: isCollapsed ? '68px' : `${sidebarWidth}px` } : undefined}
      >
        <SidebarNav
          isCollapsed={isCollapsed}
          activeTab={activeTab}
          documentsCount={documents.length}
          onToggleCollapsed={toggleCollapsed}
          onNewChat={onNewChat}
          onSelectTab={onSelectTab}
          onCloseMobile={() => setIsOpen(false)}
          onOpenUpload={() => setIsUploadModalOpen(true)}
        />

        {!isCollapsed && (
          <SidebarDocsTree
            documents={documents}
            documentsByFolder={documentsByFolder}
            isDocsExpanded={isDocsExpanded}
            isLoadingDocs={isLoadingDocs}
            isDeletingDoc={isDeletingDoc}
            docToDelete={docToDelete}
            onToggleDocsExpanded={toggleDocsExpanded}
            onOpenViewer={(item) => {
              setSelectedDoc(item);
              setIsViewerOpen(true);
            }}
            onRequestDelete={(item) => setDocToDelete(item)}
            onOpenUpload={() => setIsUploadModalOpen(true)}
          />
        )}

        <SidebarFooter
          user={user}
          isCollapsed={isCollapsed}
          isProfileWindowOpen={isProfileWindowOpen}
          profileFooterRef={profileFooterRef}
          docCount={documents.length}
          subjectCount={existingSubjectNames.length}
          onToggleProfile={() => setIsProfileWindowOpen((prev) => !prev)}
          onCloseProfile={() => setIsProfileWindowOpen(false)}
          onUserUpdate={(updated) => {
            const merged = { ...user, ...updated };
            setUser(merged);
            localStorage.setItem('user', JSON.stringify(merged));
            window.dispatchEvent(new CustomEvent('arkhiv:user-updated', { detail: merged }));
          }}
          onLogout={handleLogout}
          onSelectTab={onSelectTab}
        />

        {!isCollapsed && (
          <div
            className="sidebar-resizer"
            onMouseDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
            onDoubleClick={() => {
              setSidebarWidth(DEFAULT_SIDEBAR_WIDTH);
              localStorage.setItem('arkhiv_sidebar_width', String(DEFAULT_SIDEBAR_WIDTH));
            }}
            title="Drag to resize sidebar • Double-click to reset"
            role="separator"
            aria-orientation="vertical"
          />
        )}
      </aside>

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        folders={folders}
        subjects={existingSubjectNames}
      />

      <DocumentViewerModal
        document={
          documents.find((d) => (d._id || d.id) === (selectedDoc?._id || selectedDoc?.id)) ||
          selectedDoc
        }
        isOpen={isViewerOpen}
        onClose={() => {
          setIsViewerOpen(false);
          setSelectedDoc(null);
        }}
        onDeleteSuccess={(deletedDocId) => {
          setDocuments((prev) => prev.filter((d) => (d._id || d.id) !== deletedDocId));
          window.dispatchEvent(
            new CustomEvent('arkhiv:document-deleted', { detail: { id: deletedDocId } })
          );
        }}
      />

      <DeleteConfirmModal
        isOpen={Boolean(docToDelete)}
        onClose={() => {
          if (!isDeletingDoc) setDocToDelete(null);
        }}
        onConfirm={handleConfirmDeleteDoc}
        title="Delete Document"
        itemName={docToDelete?.title}
        itemSubject={docToDelete?.subject}
        warningMessage="Are you sure you want to delete this document? This will permanently remove the file and all associated study notes from MongoDB."
        isDeleting={isDeletingDoc}
      />
    </>
  );
};

export default SidebarLayout;
