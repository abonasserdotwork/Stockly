const Product = require("../models/product.model.js");
const Category = require("../models/category.model.js");
const SaleOrder = require("../models/saleOrder.model.js");

const getOverview = async (req, res) => {
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startDate = new Date(today);
  startDate.setUTCDate(startDate.getUTCDate() - 29);
  const activeProducts = { isArchived: false };
  const lowStockFilter = {
    ...activeProducts,
    $expr: { $lte: ["$quantity", "$reorderLevel"] },
  };

  const [
    productStats,
    categoryCount,
    lowStockCount,
    lowStockItems,
    stockByCategory,
    dailySales,
    recentSales,
  ] = await Promise.all([
    Product.aggregate([
      { $match: activeProducts },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          inventoryValue: { $sum: { $multiply: ["$quantity", "$cost"] } },
        },
      },
    ]),
    Category.countDocuments(),
    Product.countDocuments(lowStockFilter),
    Product.find(lowStockFilter)
      .select("name quantity reorderLevel")
      .sort({ quantity: 1, name: 1 })
      .limit(5)
      .lean(),
    Product.aggregate([
      { $match: activeProducts },
      {
        $group: {
          _id: "$category",
          quantity: { $sum: "$quantity" },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          name: { $ifNull: ["$category.name", "Uncategorized"] },
          quantity: 1,
        },
      },
      { $sort: { quantity: -1, name: 1 } },
      { $limit: 5 },
    ]),
    SaleOrder.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $gte: startDate, $lt: new Date(today.getTime() + 86400000) },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" },
          },
          total: { $sum: "$total" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    SaleOrder.find()
      .select("invoiceNumber total status createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const salesByDate = new Map(dailySales.map((item) => [item._id, item]));
  const salesTrend = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    const sales = salesByDate.get(key);
    return { date: key, total: sales?.total ?? 0, count: sales?.count ?? 0 };
  });
  const monthSales = dailySales.reduce(
    (summary, item) => ({
      total: summary.total + item.total,
      count: summary.count + item.count,
    }),
    { total: 0, count: 0 },
  );

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalProducts: productStats[0]?.count ?? 0,
        categoryCount,
        inventoryValue: productStats[0]?.inventoryValue ?? 0,
        lowStockCount,
        salesLast30Days: monthSales.total,
        completedSalesLast30Days: monthSales.count,
      },
      salesTrend,
      stockByCategory,
      lowStockItems,
      recentSales,
    },
  });
};

module.exports = { getOverview };
