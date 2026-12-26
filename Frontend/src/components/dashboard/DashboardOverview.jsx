import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderPlus, Plus, UploadCloud, BookOpen, AlertCircle } from 'lucide-react';

import OverviewStats from './OverviewStats';
import SubjectCard from './SubjectCard';
import LearningProgressSection from './LearningProgressSection';
import RecentActivitySection from './RecentActivitySection';
import UploadedDocsCard from './UploadedDocsCard';
import CreateSubjectModal from './CreateSubjectModal';
import UploadModal from './UploadModal';
import SubjectDetailModal from './SubjectDetailModal';
import DashboardSkeleton from './DashboardSkeleton';
import useDashboardData from '../../hooks/useDashboardData';

const DashboardOverview = ({ onSelectTab, onOpenDocumentViewer }) => {
  const {
    dashboardData,
    isLoading,
    error,
    fetchDashboard,
    handleToggleTopic,
    handleAddTopic,
    handleSubjectCreated,
    handleDeleteSubject,
    handleUpdateSubject,
    handleUploadSuccess,
  } = useDashboardData();

  const [isCreateSubjectOpen, setIsCreateSubjectOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadPreselectedSubject, setUploadPreselectedSubject] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [isSubjectDetailOpen, setIsSubjectDetailOpen] = useState(false);

  const handleStudyWithAI = () => {
    if (onSelectTab) onSelectTab('chat');
  };

  const handleOpenSubjectModal = (subj) => {
    setSelectedSubjectId(subj.id);
    setIsSubjectDetailOpen(true);
  };

  return (
    <div className="dashboard-page-container">
      {/* Error Alert */}
      {error && (
        <div className="dashboard-error-banner">
          <AlertCircle size={18} />
          <span>{typeof error === 'object' ? error.message : error}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', alignItems: 'center' }}>
            {error.isConnectionError && (
              <Link
                to="/server-offline"
                state={{ isBackendOffline: true }}
                className="btn-retry"
                style={{
                  textDecoration: 'none',
                  background: 'rgba(239, 68, 68, 0.25)',
                  borderColor: 'rgba(239, 68, 68, 0.5)',
                }}
              >
                Server Status
              </Link>
            )}
            <button type="button" className="btn-retry" onClick={() => fetchDashboard(true)}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Main Content Body */}
      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="dashboard-content-layout">
          {/* 1. Overview Section */}
          <section className="dashboard-section section-overview">
            <div className="section-title-wrap">
              <h2 className="section-main-heading">Overview</h2>
            </div>
            <OverviewStats stats={dashboardData.stats} />
          </section>

          {/* 2 & 3. Subject Cards & Topic Tracking Section */}
          <section className="dashboard-section section-subjects">
            <div className="section-title-wrap with-action">
              <h2 className="section-main-heading">My Vaults</h2>

              <button
                type="button"
                className="btn-add-subject-top"
                onClick={() => setIsCreateSubjectOpen(true)}
              >
                <Plus size={16} strokeWidth={2.2} />
                <span>New Vault</span>
              </button>
            </div>

            {dashboardData.subjects.length === 0 ? (
              <div className="empty-subjects-card">
                <BookOpen size={48} className="empty-subjects-icon" />
                <h3 className="empty-subjects-title">No Subjects in Your Curriculum</h3>
                <p className="empty-subjects-desc">
                  You haven't added any subjects yet. Upload learning materials (PDF, DOC, TXT) or
                  create a custom subject to automatically generate your curriculum.
                </p>
                <div className="empty-subjects-actions">
                  <button
                    type="button"
                    className="btn-empty-primary"
                    onClick={() => setIsUploadModalOpen(true)}
                  >
                    <UploadCloud size={16} />
                    <span>Upload Study Material</span>
                  </button>
                  <button
                    type="button"
                    className="btn-empty-secondary"
                    onClick={() => setIsCreateSubjectOpen(true)}
                  >
                    <FolderPlus size={16} />
                    <span>Create Custom Subject</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="subjects-cards-grid">
                {dashboardData.subjects.map((subject) => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    onOpenSubject={handleOpenSubjectModal}
                    onStudyWithAI={handleStudyWithAI}
                  />
                ))}
              </div>
            )}
          </section>

          {/* 4. Visual Learning Progress Section */}
          <section className="dashboard-section section-learning-progress">
            <div className="section-title-wrap">
              <h2 className="section-main-heading">Learning Progress</h2>
            </div>
            <LearningProgressSection
              stats={dashboardData.stats}
              subjects={dashboardData.subjects}
            />
          </section>

          {/* 5. Recent Activity & Uploaded Documents Section */}
          <section className="dashboard-section section-activity-and-docs">
            <div className="activity-docs-grid">
              <div className="grid-col-activity">
                <RecentActivitySection
                  recentActivity={dashboardData.recentActivity}
                  recentDocuments={dashboardData.recentDocuments}
                />
              </div>

              <div className="grid-col-docs">
                <UploadedDocsCard
                  documents={dashboardData.recentDocuments}
                  onSelectTab={onSelectTab}
                  onOpenUpload={() => setIsUploadModalOpen(true)}
                  onOpenDocumentViewer={onOpenDocumentViewer}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Subject Study Progress & Topics Detail Modal */}
      <SubjectDetailModal
        subject={dashboardData.subjects.find((s) => s.id === selectedSubjectId)}
        documents={dashboardData.recentDocuments}
        isOpen={isSubjectDetailOpen}
        onClose={() => {
          setIsSubjectDetailOpen(false);
          setSelectedSubjectId(null);
        }}
        onToggleTopic={handleToggleTopic}
        onAddTopic={handleAddTopic}
        onDeleteSubject={handleDeleteSubject}
        onUpdateSubject={handleUpdateSubject}
        onStudyWithAI={handleStudyWithAI}
        onStudyFlashcards={(subName) => {
          if (onSelectTab) onSelectTab('flashcards', { subject: subName });
        }}
        onTakeQuiz={(subName) => {
          if (onSelectTab) onSelectTab('quiz', { subject: subName });
        }}
        onUploadDocument={(subName) => {
          const prefill =
            subName ||
            dashboardData.subjects.find((s) => s.id === selectedSubjectId)?.name ||
            '';
          setUploadPreselectedSubject(prefill);
          setIsUploadModalOpen(true);
        }}
        onOpenDocumentViewer={onOpenDocumentViewer}
      />

      {/* Create Subject Modal */}
      <CreateSubjectModal
        isOpen={isCreateSubjectOpen}
        onClose={() => setIsCreateSubjectOpen(false)}
        onSubjectCreated={handleSubjectCreated}
      />

      {/* Upload Study Material Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setUploadPreselectedSubject('');
        }}
        onUploadSuccess={handleUploadSuccess}
        subjects={dashboardData.subjects}
        initialSubject={uploadPreselectedSubject}
      />
    </div>
  );
};

export default DashboardOverview;
