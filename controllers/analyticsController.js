import Order from '../models/Order.js';

// Grouping local time pe honi chahiye, UTC pe nahi — warna Pakistan mein
// raat 2 baje ka order pichle din mein chala jata hai
const TZ = 'Asia/Karachi';

const dayKey = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(date);

// @desc   Sales analytics (admin only)
// @route  GET /api/analytics?days=7
export const getAnalytics = async (req, res) => {
  try {
    const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 90);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [totalsRaw, dailyRaw, itemsRaw, hoursRaw, categoriesRaw] = await Promise.all([
      // Lifetime totals
      Order.aggregate([
        { $group: { _id: null, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
      ]),

      // Din ke hisaab se revenue
      Order.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } },
            revenue: { $sum: '$totalPrice' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Sabse zyada bikne wale items
      Order.aggregate([
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            qty: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { qty: -1 } },
        { $limit: 8 },
      ]),

      // Ghante ke hisaab se orders — rush kab hota hai
      Order.aggregate([
        {
          $group: {
            _id: { $hour: { date: '$createdAt', timezone: TZ } },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Category ke hisaab se revenue — order item se menu item, phir category tak
      Order.aggregate([
        { $unwind: '$items' },
        {
          $lookup: {
            from: 'menuitems',
            localField: 'items.menuItem',
            foreignField: '_id',
            as: 'dish',
          },
        },
        { $unwind: { path: '$dish', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'categories',
            localField: 'dish.category',
            foreignField: '_id',
            as: 'cat',
          },
        },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ['$cat.name', 'Uncategorised'] },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            qty: { $sum: '$items.quantity' },
          },
        },
        { $sort: { revenue: -1 } },
      ]),
    ]);

    // Khali din bhi bharo, warna chart mein gaps aa jate hain
    const dailyMap = new Map(dailyRaw.map((d) => [d._id, d]));
    const revenueByDay = [];
    for (let i = days - 1; i >= 0; i--) {
      const key = dayKey(new Date(Date.now() - i * 24 * 60 * 60 * 1000));
      const hit = dailyMap.get(key);
      revenueByDay.push({ date: key, revenue: hit?.revenue ?? 0, orders: hit?.orders ?? 0 });
    }

    // 24 ghante poore bharo
    const hourMap = new Map(hoursRaw.map((h) => [h._id, h.orders]));
    const byHour = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      orders: hourMap.get(hour) ?? 0,
    }));

    const totals = totalsRaw[0] ?? { revenue: 0, orders: 0 };

    res.json({
      days,
      totals: {
        revenue: totals.revenue,
        orders: totals.orders,
        avgOrder: totals.orders ? Math.round(totals.revenue / totals.orders) : 0,
      },
      revenueByDay,
      topItems: itemsRaw.map((i) => ({ name: i._id, qty: i.qty, revenue: i.revenue })),
      byHour,
      byCategory: categoriesRaw.map((c) => ({ name: c._id, revenue: c.revenue, qty: c.qty })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
