import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';

const Moderation = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchReports();
  }, [page]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/reports', {
        params: { page, limit: 20 }
      });

      if (response.data.success) {
        setReports(response.data.data.reports);
        setPagination(response.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (userId, action) => {
    try {
      if (action === 'suspend') {
        await api.put(`/admin/users/${userId}/suspend`, {
          days: 7,
          reason: 'Reported by users'
        });
        toast.success('User suspended');
      } else if (action === 'dismiss') {
        toast.info('Report dismissed');
      }
      fetchReports();
    } catch (error) {
      toast.error('Action failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Moderation</h1>

      {reports.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Reports
          </h3>
          <p className="text-gray-600">
            All clear! No users have been reported.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.user.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                      <span className="text-red-600 font-bold text-lg">
                        {report.user.username?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">
                        {report.user.username}
                      </h3>
                      <p className="text-sm text-gray-500">{report.user.email}</p>
                    </div>
                    <span className={`ml-4 px-3 py-1 rounded-full text-sm font-semibold ${
                      report.reportCount > 3 
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {report.reportCount} {report.reportCount === 1 ? 'report' : 'reports'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <h4 className="font-medium text-gray-700">Reports:</h4>
                    {report.reports.map((r, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Reason:</span> {r.reason || 'No reason provided'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Reported on {formatDate(r.reportedAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  {report.user.status === 'active' ? (
                    <>
                      <button
                        onClick={() => handleAction(report.user.id, 'suspend')}
                        className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                      >
                        Suspend User
                      </button>
                      <button
                        onClick={() => handleAction(report.user.id, 'dismiss')}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                      >
                        Dismiss
                      </button>
                    </>
                  ) : (
                    <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-center">
                      {report.user.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Moderation;
