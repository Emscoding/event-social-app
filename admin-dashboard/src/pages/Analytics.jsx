import React, { useState, useEffect } from 'react';
import { LineChartComponent, BarChartComponent } from '../components/Chart';
import api from '../services/api';
import { toast } from 'react-toastify';

const Analytics = () => {
  const [userGrowth, setUserGrowth] = useState([]);
  const [eventCategories, setEventCategories] = useState([]);
  const [messageVolume, setMessageVolume] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchAnalytics();
  }, [days]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [userGrowthRes, categoriesRes, messageVolumeRes] = await Promise.all([
        api.get(`/admin/analytics/user-growth?days=${days}`),
        api.get('/admin/analytics/event-categories'),
        api.get(`/admin/analytics/message-volume?days=${days}`)
      ]);

      if (userGrowthRes.data.success) {
        setUserGrowth(userGrowthRes.data.data);
      }

      if (categoriesRes.data.success) {
        setEventCategories(categoriesRes.data.data);
      }

      if (messageVolumeRes.data.success) {
        setMessageVolume(messageVolumeRes.data.data);
      }
    } catch (error) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Charts Grid */}
      <div className="space-y-6">
        <LineChartComponent
          data={userGrowth}
          dataKey="users"
          xKey="date"
          title="User Growth Over Time"
          color="#0ea5e9"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BarChartComponent
            data={eventCategories}
            dataKey="count"
            xKey="category"
            title="Events by Category"
            color="#10b981"
          />

          <LineChartComponent
            data={messageVolume}
            dataKey="messages"
            xKey="date"
            title="Message Volume Over Time"
            color="#f59e0b"
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Users Growth</h3>
            <p className="text-3xl font-bold text-primary-600">
              {userGrowth.reduce((sum, item) => sum + item.users, 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">new users in period</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Events</h3>
            <p className="text-3xl font-bold text-green-600">
              {eventCategories.reduce((sum, item) => sum + item.count, 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">active events</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Total Messages</h3>
            <p className="text-3xl font-bold text-orange-600">
              {messageVolume.reduce((sum, item) => sum + item.messages, 0)}
            </p>
            <p className="text-sm text-gray-500 mt-1">messages sent in period</p>
          </div>
        </div>

        {/* Most Popular Category */}
        {eventCategories.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Most Popular Event Category</h3>
            <div className="flex items-center gap-4">
              <div className="text-6xl">🏆</div>
              <div>
                <p className="text-2xl font-bold capitalize">
                  {eventCategories[0]?.category}
                </p>
                <p className="text-gray-500">
                  {eventCategories[0]?.count} events
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
