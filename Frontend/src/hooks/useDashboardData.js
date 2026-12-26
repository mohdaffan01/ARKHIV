import { useState, useEffect } from 'react';
import {
  getDashboardDataApi,
  toggleTopicApi,
  createSubjectApi,
  updateSubjectApi,
  deleteSubjectApi,
  addTopicApi,
} from '../api/progressApi';

const INITIAL_DATA = {
  stats: {
    totalSubjects: 0,
    totalTopics: 0,
    completedTopics: 0,
    overallProgress: 0,
    uploadedDocuments: 0,
  },
  subjects: [],
  recentActivity: [],
  recentDocuments: [],
};

/**
 * Custom hook encapsulating Dashboard state, window event sync,
 * optimistic updates, and backend CRUD handlers.
 */
export const useDashboardData = () => {
  const [dashboardData, setDashboardData] = useState(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = async (showLoading = true) => {
    try {
      if (showLoading) setIsLoading(true);
      setError(null);
      const data = await getDashboardDataApi();
      if (data && data.success) {
        setDashboardData({
          stats: data.stats || {},
          subjects: data.subjects || [],
          recentActivity: data.recentActivity || [],
          recentDocuments: data.recentDocuments || [],
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      const isConnectionError = !err.response || err.code === 'ERR_NETWORK';
      setError({
        message: isConnectionError
          ? 'Backend API server is offline or unreachable. Please check your backend connection.'
          : err.response?.data?.message || 'Could not connect to backend server.',
        isConnectionError,
      });
    } finally {
      if (showLoading) setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Instant optimistic update for newly uploaded documents
  const applyOptimisticDocument = (newDoc) => {
    if (!newDoc) return;
    setDashboardData((prev) => {
      const docId = newDoc._id || newDoc.id || `doc-${Date.now()}`;
      const docSubject = (newDoc.subject || 'General').trim();
      const docTitle = newDoc.title || newDoc.originalFileName || 'Untitled Document';

      const formattedDoc = {
        id: docId,
        _id: docId,
        title: docTitle,
        subject: docSubject,
        topic: newDoc.topic || '',
        contentType: newDoc.contentType || 'file',
        fileSize: newDoc.fileSize || 0,
        processingStatus: newDoc.processingStatus || 'uploaded',
        createdAt: newDoc.createdAt || new Date().toISOString(),
      };

      const existingDocIndex = (prev.recentDocuments || []).findIndex(
        (d) => (d.id || d._id) === docId
      );
      const updatedRecentDocs =
        existingDocIndex >= 0
          ? prev.recentDocuments.map((d, i) => (i === existingDocIndex ? formattedDoc : d))
          : [formattedDoc, ...(prev.recentDocuments || [])];

      let subjectFound = false;
      const updatedSubjects = (prev.subjects || []).map((subj) => {
        if (subj.name && subj.name.trim().toLowerCase() === docSubject.toLowerCase()) {
          subjectFound = true;
          return { ...subj, documentCount: (subj.documentCount || 0) + 1 };
        }
        return subj;
      });

      if (!subjectFound && docSubject) {
        updatedSubjects.push({
          id: `sub-opt-${Date.now().toString(36)}`,
          name: docSubject,
          code: '',
          description: `Generated from ${docTitle}`,
          category: 'Coursework',
          icon: 'BookOpen',
          color: '#10a37f',
          totalTopics: 0,
          completedTopics: 0,
          progress: 0,
          topics: [],
          documentCount: 1,
          createdAt: new Date().toISOString(),
        });
      }

      const newActivity = {
        id: `act-opt-${Date.now()}`,
        type: 'doc_uploaded',
        title: `Uploaded document: "${docTitle}"`,
        subject: docSubject,
        timestamp: new Date().toISOString(),
      };

      return {
        ...prev,
        stats: {
          ...prev.stats,
          uploadedDocuments: (prev.stats?.uploadedDocuments || 0) + 1,
          totalSubjects: updatedSubjects.length,
        },
        subjects: updatedSubjects,
        recentDocuments: updatedRecentDocs,
        recentActivity: [newActivity, ...(prev.recentActivity || [])].slice(0, 15),
      };
    });
  };

  useEffect(() => {
    fetchDashboard(true);

    const handleDocUploaded = (event) => {
      if (event.detail) applyOptimisticDocument(event.detail);
      fetchDashboard(false);
      setTimeout(() => fetchDashboard(false), 2500);
      setTimeout(() => fetchDashboard(false), 5500);
    };

    const handleDocDeleted = (event) => {
      const deletedId = event.detail?.id;
      if (deletedId) {
        setDashboardData((prev) => ({
          ...prev,
          recentDocuments: (prev.recentDocuments || []).filter(
            (d) => (d.id || d._id) !== deletedId
          ),
          stats: {
            ...prev.stats,
            uploadedDocuments: Math.max(0, (prev.stats?.uploadedDocuments || 1) - 1),
          },
        }));
      }
      fetchDashboard(false);
    };

    const handleRefreshEvent = () => fetchDashboard(false);

    window.addEventListener('arkhiv:document-uploaded', handleDocUploaded);
    window.addEventListener('arkhiv:document-deleted', handleDocDeleted);
    window.addEventListener('arkhiv:refresh-dashboard', handleRefreshEvent);

    return () => {
      window.removeEventListener('arkhiv:document-uploaded', handleDocUploaded);
      window.removeEventListener('arkhiv:document-deleted', handleDocDeleted);
      window.removeEventListener('arkhiv:refresh-dashboard', handleRefreshEvent);
    };
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchDashboard(false);
  };

  const handleToggleTopic = async (subjectId, topicId, subtopicIdOrCompleted, explicitCompleted) => {
    let subtopicId = null;
    let newCompleted = false;

    if (typeof subtopicIdOrCompleted === 'boolean') {
      newCompleted = subtopicIdOrCompleted;
    } else {
      subtopicId = subtopicIdOrCompleted;
      newCompleted = typeof explicitCompleted === 'boolean' ? explicitCompleted : true;
    }

    setDashboardData((prev) => {
      let itemName = '';
      let subjectName = '';

      const updatedSubjects = prev.subjects.map((subj) => {
        const isTargetSubj =
          subj.id === subjectId ||
          (subj._id && subj._id.toString() === String(subjectId)) ||
          (subj.name &&
            subjectId &&
            subj.name.trim().toLowerCase() === String(subjectId).trim().toLowerCase());
        if (!isTargetSubj) return subj;
        subjectName = subj.name;

        const updatedTopics = (subj.topics || []).map((t) => {
          const isTargetTopic =
            t.id === topicId ||
            (t._id && t._id.toString() === String(topicId)) ||
            (t.name &&
              topicId &&
              t.name.trim().toLowerCase() === String(topicId).trim().toLowerCase()) ||
            (t.name &&
              topicId &&
              t.name.replace(/^\d+[\.\:\-]?\s*/, '').trim().toLowerCase() ===
                String(topicId).replace(/^\d+[\.\:\-]?\s*/, '').trim().toLowerCase());
          if (!isTargetTopic) return t;

          if (subtopicId) {
            const updatedSubtopics = (t.subtopics || []).map((st) => {
              const isTargetSub =
                st.id === subtopicId ||
                (st._id && st._id.toString() === String(subtopicId)) ||
                (st.name &&
                  subtopicId &&
                  st.name.trim().toLowerCase() === String(subtopicId).trim().toLowerCase()) ||
                (st.name &&
                  subtopicId &&
                  st.name.replace(/^\d+[\.\:\-]?\d*[\.\:\-]?\s*/, '').trim().toLowerCase() ===
                    String(subtopicId)
                      .replace(/^\d+[\.\:\-]?\d*[\.\:\-]?\s*/, '')
                      .trim()
                      .toLowerCase());
              if (!isTargetSub) return st;
              itemName = st.name;
              return { ...st, completed: newCompleted, completedAt: newCompleted ? new Date() : null };
            });
            const allSubsDone =
              updatedSubtopics.length > 0 && updatedSubtopics.every((st) => st.completed);
            return {
              ...t,
              completed: allSubsDone,
              completedAt: allSubsDone ? new Date() : null,
              subtopics: updatedSubtopics,
            };
          }

          itemName = t.name;
          const updatedSubtopics = (t.subtopics || []).map((st) => ({
            ...st,
            completed: newCompleted,
            completedAt: newCompleted ? new Date() : null,
          }));
          return {
            ...t,
            completed: newCompleted,
            completedAt: newCompleted ? new Date() : null,
            subtopics: updatedSubtopics,
          };
        });

        let total = 0;
        let completed = 0;
        updatedTopics.forEach((top) => {
          if (top.subtopics && top.subtopics.length > 0) {
            total += top.subtopics.length;
            completed += top.subtopics.filter((st) => st.completed).length;
          } else {
            total += 1;
            if (top.completed) completed += 1;
          }
        });
        return {
          ...subj,
          topics: updatedTopics,
          totalTopics: total,
          completedTopics: completed,
          progress: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      });

      let totalTopics = 0;
      let completedTopics = 0;
      updatedSubjects.forEach((s) => {
        (s.topics || []).forEach((top) => {
          if (top.subtopics && top.subtopics.length > 0) {
            totalTopics += top.subtopics.length;
            completedTopics += top.subtopics.filter((st) => st.completed).length;
          } else {
            totalTopics += 1;
            if (top.completed) completedTopics += 1;
          }
        });
      });

      const optimisticActivity = {
        id: `opt-act-${Date.now()}`,
        type: newCompleted ? 'topic_completed' : 'topic_uncompleted',
        title: newCompleted ? `Completed: "${itemName}"` : `Marked incomplete: "${itemName}"`,
        subject: subjectName,
        timestamp: new Date(),
      };

      return {
        ...prev,
        stats: {
          ...prev.stats,
          totalTopics,
          completedTopics,
          overallProgress: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
        },
        subjects: updatedSubjects,
        recentActivity: [optimisticActivity, ...prev.recentActivity.slice(0, 14)],
      };
    });

    try {
      const res = await toggleTopicApi(subjectId, topicId, subtopicId, newCompleted);
      if (res && res.subject) {
        setDashboardData((prev) => ({
          ...prev,
          stats: res.stats || prev.stats,
          subjects: prev.subjects.map((s) =>
            s.id === subjectId ||
            (s._id && s._id.toString() === String(subjectId)) ||
            (res.subject &&
              (s.id === res.subject.id ||
                (s._id && res.subject._id && s._id.toString() === res.subject._id.toString())))
              ? { ...s, ...res.subject }
              : s
          ),
        }));
      }
    } catch (err) {
      console.error('Failed to sync topic status with backend:', err);
      fetchDashboard(false);
    }
  };

  const handleAddTopic = async (subjectId, name, parentTopicId) => {
    try {
      const res = await addTopicApi(subjectId, name, parentTopicId);
      if (res && res.subject) {
        setDashboardData((prev) => ({
          ...prev,
          stats: res.stats || prev.stats,
          subjects: prev.subjects.map((s) =>
            s.id === subjectId ||
            (s._id && s._id.toString() === String(subjectId)) ||
            (res.subject &&
              (s.id === res.subject.id ||
                (s._id && res.subject._id && s._id.toString() === res.subject._id.toString())))
              ? { ...s, ...res.subject }
              : s
          ),
        }));
      }
    } catch (err) {
      console.error('Failed to add topic:', err);
      alert('Could not add topic. Please check backend connection.');
    }
  };

  const handleSubjectCreated = async (payload) => {
    const res = await createSubjectApi(payload);
    if (res && res.subject) {
      setDashboardData((prev) => {
        const exists = (prev.subjects || []).some(
          (s) =>
            s.id === res.subject.id ||
            s.name?.trim().toLowerCase() === res.subject.name?.trim().toLowerCase()
        );
        const newSubj = { ...res.subject, documentCount: res.subject.documentCount || 0 };
        return {
          ...prev,
          stats: res.stats || prev.stats,
          subjects: exists ? prev.subjects : [...(prev.subjects || []), newSubj],
        };
      });
      window.dispatchEvent(new CustomEvent('arkhiv:refresh-dashboard'));
      await fetchDashboard(false);
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    try {
      const res = await deleteSubjectApi(subjectId);
      if (res) {
        setDashboardData((prev) => ({
          ...prev,
          stats: res.stats || prev.stats,
          subjects: prev.subjects.filter((s) => s.id !== subjectId),
          recentDocuments: (prev.recentDocuments || []).filter(
            (d) => d.subject?.trim().toLowerCase() !== res.deletedSubjectName?.trim().toLowerCase()
          ),
        }));
        window.dispatchEvent(new CustomEvent('arkhiv:refresh-dashboard'));
        window.dispatchEvent(
          new CustomEvent('arkhiv:document-deleted', {
            detail: { subject: res.deletedSubjectName },
          })
        );
        await fetchDashboard(false);
      }
    } catch (err) {
      console.error('Failed to delete subject:', err);
      alert('Could not delete subject.');
    }
  };

  const handleUpdateSubject = async (subjectId, updateData) => {
    const res = await updateSubjectApi(subjectId, updateData);
    if (res && res.subject) {
      setDashboardData((prev) => ({
        ...prev,
        stats: res.stats || prev.stats,
        subjects: prev.subjects.map((s) => (s.id === subjectId ? { ...s, ...res.subject } : s)),
      }));
      await fetchDashboard(false);
      return res.subject;
    }
  };

  const handleUploadSuccess = (uploadedDoc) => {
    if (uploadedDoc) applyOptimisticDocument(uploadedDoc);
    fetchDashboard(false);
  };

  return {
    dashboardData,
    isLoading,
    isRefreshing,
    error,
    fetchDashboard,
    handleRefresh,
    handleToggleTopic,
    handleAddTopic,
    handleSubjectCreated,
    handleDeleteSubject,
    handleUpdateSubject,
    handleUploadSuccess,
  };
};

export default useDashboardData;
