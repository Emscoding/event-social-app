import React, { useState, useEffect } from 'react';
import { FiSearch } from 'react-icons/fi';
import EventTable from '../components/EventTable';
import Modal from '../components/Modal';
import api from '../services/api';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const categories = ['music', 'sports', 'networking', 'tech', 'food', 'art', 'other'];

  useEffect(() => {
    fetchEvents();
  }, [page, category, search]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/events', {
        params: { page, limit: 20, search, category }
      });

      if (response.data.success) {
        setEvents(response.data.data.events);
        setPagination(response.data.data.pagination);
      }
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, event) => {
    if (action === 'view') {
      try {
        const response = await api.get(`/admin/events/${event._id}`);
        if (response.data.success) {
          setSelectedEvent(response.data.data);
          setShowModal(true);
        }
      } catch (error) {
        toast.error('Failed to load event details');
      }
    } else if (action === 'delete') {
      if (window.confirm('Are you sure you want to delete this event?')) {
        try {
          await api.delete(`/admin/events/${event._id}`);
          toast.success('Event deleted successfully');
          fetchEvents();
        } catch (error) {
          toast.error('Failed to delete event');
        }
      }
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Event Management</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-lg shadow">
        <EventTable events={events} onAction={handleAction} loading={loading} />

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 border-t">
            <p className="text-sm text-gray-700">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} total events)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Event Details Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Event Details"
        size="lg"
      >
        {selectedEvent?.event && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Title</label>
                <p className="text-gray-900">{selectedEvent.event.title}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Category</label>
                <p className="text-gray-900">{selectedEvent.event.category}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Start Date</label>
                <p className="text-gray-900">{formatDate(selectedEvent.event.startDate)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">End Date</label>
                <p className="text-gray-900">{formatDate(selectedEvent.event.endDate)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Creator</label>
                <p className="text-gray-900">{selectedEvent.event.createdBy?.username}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Venue</label>
                <p className="text-gray-900">{selectedEvent.event.location?.venue || 'N/A'}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Description</label>
              <p className="text-gray-900">{selectedEvent.event.description}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Statistics</label>
              <div className="grid grid-cols-3 gap-4 mt-2">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Total Attendees</p>
                  <p className="text-2xl font-bold">{selectedEvent.stats?.attendeeCount || 0}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Checked In</p>
                  <p className="text-2xl font-bold">{selectedEvent.stats?.checkedInCount || 0}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">Messages</p>
                  <p className="text-2xl font-bold">{selectedEvent.stats?.messageCount || 0}</p>
                </div>
              </div>
            </div>
            {selectedEvent.event.attendees?.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-700">Attendees</label>
                <div className="mt-2 max-h-48 overflow-y-auto">
                  {selectedEvent.event.attendees.map((attendee, index) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b">
                      <span>{attendee.userId?.username || 'Unknown'}</span>
                      {attendee.checkedIn && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          Checked In
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Events;
