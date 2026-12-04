const SaleOrder = require("../models/saleOrder.model.js"); // M1's model

const DAY = 86400000;
const MAX_DAYS = 366;
const toDay = (date) => date.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// GET /api/reports/sales?from=YYYY-MM-DD&to=YYYY-MM-DD&page&limit
// Days are UTC days. Revenue counts completed sales only; cancelled sales are reported separately.
const getSalesReport = async (req, res) => {
  const to = req.query.to || toDay(new Date());
  const from = req.query.from || toDay(new Date(Date.parse(to) - 29 * DAY)); // default: last 30 days
  const days = Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;

  if (days < 1) {
    return res.status(200).json({ success: false, message: "Start date must be on or before the end date." });
  }
  if (days > MAX_DAYS) {
    return res.status(200).json({ success: false, message: `Choose a range of ${MAX_DAYS} days or less.` });
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T23:59:59.999Z`);
  const inRange = { createdAt: { $gte: start, $lte: end } };
  const completed = { ...inRange, status: "completed" };

  const [byStatus, unitStats, daily, topProducts, rows, total] = await Promise.all([
    SaleOrder.aggregate([
      { $match: inRange },
      { $group: { _id: "$status", count: { $sum: 1 }, total: { $sum: "$total" } } },
    ]),
    SaleOrder.aggregate([
      { $match: completed },
      { $unwind: "$items" },
      { $group: { _id: null, units: { $sum: "$items.quantity" } } },
    ]),
    SaleOrder.aggregate([
      { $match: completed },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
          total: { $sum: "$total" },
          count: { $sum: 1 },
        },
      },
    ]),
    SaleOrder.aggregate([
      { $match: completed },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          sku: { $first: "$items.sku" },
          units: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.lineTotal" }, // line total before the order discount
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
    SaleOrder.find(inRange)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("createdBy", "name")
      .lean(),
    SaleOrder.countDocuments(inRange),
  ]);

  const stat = (status) => byStatus.find((row) => row._id === status) ?? { count: 0, total: 0 };
  const done = stat("completed");
  const cancelled = stat("cancelled");

  // One entry per day, including days with no sales, so the chart has no gaps
  const dailyMap = new Map(daily.map((row) => [row._id, row]));
  const series = Array.from({ length: days }, (_, i) => {
    const date = toDay(new Date(Date.parse(from) + i * DAY));
    const row = dailyMap.get(date);
    return { date, total: round2(row?.total), count: row?.count ?? 0 };
  });

  return res.status(200).json({
    success: true,
    data: {
      range: { from, to, days },
      summary: {
        revenue: round2(done.total),
        salesCount: done.count,
        cancelledCount: cancelled.count,
        cancelledTotal: round2(cancelled.total),
        unitsSold: unitStats[0]?.units ?? 0,
        averageSale: done.count ? round2(done.total / done.count) : 0,
      },
      series,
      topProducts: topProducts.map((p) => ({
        productId: String(p._id),
        name: p.name,
        sku: p.sku,
        units: p.units,
        revenue: round2(p.revenue),
      })),
      sales: rows.map((sale) => ({
        id: String(sale._id),
        invoiceNo: sale.invoiceNumber, // M1 calls it invoiceNumber; the Reports UI keeps invoiceNo
        total: sale.total,
        status: sale.status,
        itemsCount: sale.items.length,
        createdAt: sale.createdAt,
        createdBy: sale.createdBy?.name ?? null,
      })),
      pagination: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) },
    },
  });
};

module.exports = { getSalesReport };