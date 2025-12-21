import express from 'express';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Message from '../models/Message.js';
import { authenticateAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

// Protect all admin routes
router.use(authenticateAdmin);

// Audit log helper
const logAdminAction = async (adminId, action, details) => {
  console.log(`[ADMIN AUDIT] User ${adminId} performed ${action}:`, details);
  // TODO: Implement database audit logging
};

// Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const weekAgo = new Date(now.setDate(now.getDate() - 7));
    const lastWeekStart = new Date(weekAgo.setHours(0, 0, 0, 0));

    // Get counts
    const [
      totalUsers,
      activeUsersToday,
      newUsersThisWeek,
      totalEvents,
      activeEventsToday,
      messagesToday
    ] = await Promise.all([
      User.countDocuments({ status: { $ne: 'deleted' } }),
      User.countDocuments({ 
        status: 'active',
        lastActive: { $gte: todayStart }
      }),
      User.countDocuments({ 
        createdAt: { $gte: lastWeekStart }
      }),
      Event.countDocuments({ isActive: true }),
      Event.countDocuments({ 
        isActive: true,
        startDate: { $gte: todayStart, $lt: new Date(todayStart.getTime() + 86400000) }
      }),
      Message.countDocuments({ 
        createdAt: { $gte: todayStart }
      })
    ]);

    // Calculate growth percentage
    const usersLastWeek = await User.countDocuments({
      createdAt: { $lt: lastWeekStart }
    });
    const growthPercentage = usersLastWeek > 0 
      ? ((totalUsers - usersLastWeek) / usersLastWeek * 100).toFixed(1)
      : 0;

    // Get recent activity
    const recentUsers = await User.find({ status: 'active' })
      .select('username email createdAt')
      .sort('-createdAt')
      .limit(5);

    const recentEvents = await Event.find({ isActive: true })
      .select('title category startDate attendees')
      .populate('createdBy', 'username')
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsersToday,
        newUsersThisWeek,
        totalEvents,
        activeEventsToday,
        messagesToday,
        growthPercentage,
        recentUsers,
        recentEvents
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics.'
    });
  }
});

// User management - Get all users with filters
router.get('/users', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { status: { $ne: 'deleted' } };

    // Apply search filter
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.firstName': { $regex: search, $options: 'i' } },
        { 'profile.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    // Apply status filter
    if (status) {
      query.status = status;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users.'
    });
  }
});

// Get single user details
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('eventsAttended', 'title startDate');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Get additional stats
    const messagesSent = await Message.countDocuments({ senderId: user._id });
    const messagesReceived = await Message.countDocuments({ recipientId: user._id });

    res.json({
      success: true,
      data: {
        user,
        stats: {
          messagesSent,
          messagesReceived,
          eventsAttended: user.eventsAttended.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details.'
    });
  }
});

// Suspend user
router.put('/users/:id/suspend', async (req, res) => {
  try {
    const { days = 7, reason = 'Policy violation' } = req.body;
    const userId = req.params.id;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot suspend your own account.'
      });
    }

    const suspendedUntil = new Date();
    suspendedUntil.setDate(suspendedUntil.getDate() + days);

    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: 'suspended',
        suspendedUntil,
        suspensionReason: reason
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    await logAdminAction(req.user._id, 'SUSPEND_USER', {
      userId,
      days,
      reason
    });

    res.json({
      success: true,
      message: 'User suspended successfully.',
      data: user
    });
  } catch (error) {
    console.error('Error suspending user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to suspend user.'
    });
  }
});

// Unsuspend user
router.put('/users/:id/unsuspend', async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        status: 'active',
        suspendedUntil: null,
        suspensionReason: null
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    await logAdminAction(req.user._id, 'UNSUSPEND_USER', { userId });

    res.json({
      success: true,
      message: 'User unsuspended successfully.',
      data: user
    });
  } catch (error) {
    console.error('Error unsuspending user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsuspend user.'
    });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account.'
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    // Soft delete - mark as deleted instead of removing
    user.status = 'deleted';
    user.email = `deleted_${user._id}@deleted.com`;
    user.username = `deleted_${user._id}`;
    await user.save();

    // Clean up user's messages
    await Message.deleteMany({
      $or: [{ senderId: userId }, { recipientId: userId }]
    });

    await logAdminAction(req.user._id, 'DELETE_USER', { userId });

    res.json({
      success: true,
      message: 'User deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user.'
    });
  }
});

// Event management - Get all events
router.get('/events', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      category = '',
      startDate = '',
      endDate = ''
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.startDate = {};
      if (startDate) query.startDate.$gte = new Date(startDate);
      if (endDate) query.startDate.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('createdBy', 'username email')
        .populate('attendees.userId', 'username')
        .sort('-startDate')
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events.'
    });
  }
});

// Get single event details
router.get('/events/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('attendees.userId', 'username email profile');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    const messageCount = await Message.countDocuments({ eventId: event._id });

    res.json({
      success: true,
      data: {
        event,
        stats: {
          messageCount,
          attendeeCount: event.attendees.length,
          checkedInCount: event.attendees.filter(a => a.checkedIn).length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event details.'
    });
  }
});

// Delete event
router.delete('/events/:id', async (req, res) => {
  try {
    const eventId = req.params.id;

    const event = await Event.findByIdAndUpdate(
      eventId,
      { isActive: false },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    await logAdminAction(req.user._id, 'DELETE_EVENT', { eventId });

    res.json({
      success: true,
      message: 'Event deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete event.'
    });
  }
});

// Moderation - Get reports
router.get('/reports', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Find users who have been reported
    const reportedUsers = await User.find({
      'reportedBy.0': { $exists: true }
    })
      .select('username email profile reportedBy status')
      .skip(skip)
      .limit(parseInt(limit))
      .populate('reportedBy.userId', 'username');

    const total = await User.countDocuments({
      'reportedBy.0': { $exists: true }
    });

    res.json({
      success: true,
      data: {
        reports: reportedUsers.map(user => ({
          user: {
            id: user._id,
            username: user.username,
            email: user.email,
            status: user.status
          },
          reportCount: user.reportedBy.length,
          reports: user.reportedBy
        })),
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports.'
    });
  }
});

// Analytics - User growth over time
router.get('/analytics/user-growth', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const userGrowth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      data: userGrowth.map(item => ({
        date: item._id,
        users: item.count
      }))
    });
  } catch (error) {
    console.error('Error fetching user growth:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user growth data.'
    });
  }
});

// Analytics - Event categories
router.get('/analytics/event-categories', async (req, res) => {
  try {
    const categories = await Event.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: categories.map(item => ({
        category: item._id,
        count: item.count
      }))
    });
  } catch (error) {
    console.error('Error fetching event categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event category data.'
    });
  }
});

// Analytics - Message volume over time
router.get('/analytics/message-volume', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const messageVolume = await Message.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      data: messageVolume.map(item => ({
        date: item._id,
        messages: item.count
      }))
    });
  } catch (error) {
    console.error('Error fetching message volume:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch message volume data.'
    });
  }
});

export default router;
