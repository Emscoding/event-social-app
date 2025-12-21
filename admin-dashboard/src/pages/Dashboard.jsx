import React, { useState, useEffect } from 'react';
import { FiUsers, FiCalendar, FiMessageSquare, FiUserPlus } from 'react-icons/fi';
import StatCard from '../components/StatCard';
import { LineChartComponent } from '../components/Chart';
import api from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, growthRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/analytics/user-growth?days=30')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      if (growthRes.data.success) {
        setUserGrowth(growthRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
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
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon={FiUsers}
          trend={parseFloat(stats?.growthPercentage || 0)}
          color="blue"
        />
        <StatCard
          title="Active Events Today"
          value={stats?.activeEventsToday || 0}
          icon={FiCalendar}
          color="green"
        />
        <StatCard
          title="Messages Today"
          value={stats?.messagesToday || 0}
          icon={FiMessageSquare}
          color="purple"
        />
        <StatCard
          title="New Users This Week"
          value={stats?.newUsersThisWeek || 0}
          icon={FiUserPlus}
          color="orange"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <LineChartComponent
          data={userGrowth}
          dataKey="users"
          xKey="date"
          title="User Growth (Last 30 Days)"
        />
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Active Users Today</h3>
          <div className="text-center py-8">
            <p className="text-5xl font-bold text-primary-600">
              {stats?.activeUsersToday || 0}
            </p>
            <p className="text-gray-500 mt-2">users online</p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
          <div className="space-y-3">
            {stats?.recentUsers?.map((user) => (
              <div key={user._id} className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">{user.username}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
            {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
              <p className="text-gray-500 text-center py-4">No recent users</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Events</h3>
          <div className="space-y-3">
            {stats?.recentEvents?.map((event) => (
              <div key={event._id} className="flex items-center justify-between py-2 border-b">
                <div>
                  <p className="font-medium">{event.title}</p>
                  <p className="text-sm text-gray-500">
                    {event.category} • {event.attendees?.length || 0} attendees
                  </p>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(event.startDate).toLocaleDateString()}
                </span>
              </div>
            ))}
            {(!stats?.recentEvents || stats.recentEvents.length === 0) && (
              <p className="text-gray-500 text-center py-4">No recent events</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
