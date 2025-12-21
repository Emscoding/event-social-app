import React, { useState, useEffect } from 'react';
import { FiSearch, FiDownload } from 'react-icons/fi';
import UserTable from '../components/UserTable';
import Modal from '../components/Modal';
import api from '../services/api';
import { toast } from 'react-toastify';
import { exportToCSV, debounce, formatDate } from '../utils/helpers';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [page, status]);

  useEffect(() => {
    const debouncedSearch = debounce(() => {
      setPage(1);
      fetchUsers();
    }, 500);
    debouncedSearch();
  }, [search]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users', {
        params: { page, limit: 20, search, status }
      });

      if (response.data.success) {
        setUsers(response.data.data.users);
        setPagination(response.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (action, user) => {
    setSelectedUser(user);
    setActionType(action);
    setShowModal(true);
  };

  const executeAction = async () => {
    try {
      let response;

      switch (actionType) {
        case 'suspend':
          response = await api.put(`/admin/users/${selectedUser._id}/suspend`, {
            days: 7,
            reason: 'Admin action'
          });
          toast.success('User suspended successfully');
          break;

        case 'unsuspend':
          response = await api.put(`/admin/users/${selectedUser._id}/unsuspend`);
          toast.success('User unsuspended successfully');
          break;

        case 'delete':
          if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            response = await api.delete(`/admin/users/${selectedUser._id}`);
            toast.success('User deleted successfully');
          }
          break;

        default:
          break;
      }

      setShowModal(false);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const handleExport = () => {
    const exportData = users.map(user => ({
      username: user.username,
      email: user.email,
      status: user.status,
      joined: formatDate(user.createdAt),
      eventsAttended: user.eventsAttended?.length || 0
    }));
    exportToCSV(exportData, 'users');
    toast.success('Users exported to CSV');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <FiDownload />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow">
        <UserTable users={users} onAction={handleAction} loading={loading} />

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 border-t">
            <p className="text-sm text-gray-700">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} total users)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Action Modal */}
      <Modal
        isOpen={showModal && actionType === 'view'}
        onClose={() => setShowModal(false)}
        title="User Details"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Username</label>
              <p className="text-gray-900">{selectedUser.username}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-gray-900">{selectedUser.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <p className="text-gray-900">{selectedUser.status}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Joined</label>
              <p className="text-gray-900">{formatDate(selectedUser.createdAt)}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Events Attended</label>
              <p className="text-gray-900">{selectedUser.eventsAttended?.length || 0}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Users;
