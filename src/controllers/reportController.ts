import { Request, Response } from 'express';
import { pool } from '../config/database';
import { RowDataPacket } from 'mysql2';

export const getReports = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    
    const dateFilter = startDate && endDate 
      ? `WHERE DATE(o.created_at) BETWEEN '${startDate}' AND '${endDate}'`
      : '';

    // Sales summary
    const [salesSummary] = await pool.query<RowDataPacket[]>(`
      SELECT 
        COUNT(*) as totalOrders,
        SUM(total) as totalRevenue,
        AVG(total) as avgOrderValue,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completedOrders,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelledOrders
      FROM orders o ${dateFilter}
    `);

    // Top selling items
    const [topItems] = await pool.query<RowDataPacket[]>(`
      SELECT 
        m.id, m.name, m.category, m.price,
        SUM(oi.quantity) as totalQuantity,
        SUM(oi.quantity * oi.price) as totalRevenue
      FROM order_items oi
      JOIN menu_items m ON oi.menu_item_id = m.id
      JOIN orders o ON oi.order_id = o.id
      ${dateFilter}
      GROUP BY m.id
      ORDER BY totalQuantity DESC
      LIMIT 10
    `);

    // Daily revenue
    const [dailyRevenue] = await pool.query<RowDataPacket[]>(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as orders,
        SUM(total) as revenue
      FROM orders o
      ${dateFilter}
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
    `);

    // Orders by status
    const [ordersByStatus] = await pool.query<RowDataPacket[]>(`
      SELECT status, COUNT(*) as count
      FROM orders o ${dateFilter}
      GROUP BY status
    `);

    // Peak hours
    const [peakHours] = await pool.query<RowDataPacket[]>(`
      SELECT 
        HOUR(created_at) as hour,
        COUNT(*) as orders
      FROM orders o ${dateFilter}
      GROUP BY HOUR(created_at)
      ORDER BY hour
    `);

    // Category performance
    const [categoryPerformance] = await pool.query<RowDataPacket[]>(`
      SELECT 
        m.category,
        COUNT(DISTINCT oi.order_id) as orders,
        SUM(oi.quantity) as itemsSold,
        SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      JOIN menu_items m ON oi.menu_item_id = m.id
      JOIN orders o ON oi.order_id = o.id
      ${dateFilter}
      GROUP BY m.category
      ORDER BY revenue DESC
    `);

    res.json({
      salesSummary: salesSummary[0],
      topItems,
      dailyRevenue,
      ordersByStatus,
      peakHours,
      categoryPerformance
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};
