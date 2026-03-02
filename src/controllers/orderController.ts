import { Request, Response } from 'express';
import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { io } from '../index';

export const getOrders = async (req: Request, res: Response) => {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(`
      SELECT o.*, c.name as customerName, c.phone as customerPhone
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC
    `);

    for (let order of orders) {
      const [items] = await pool.query<RowDataPacket[]>(`
        SELECT oi.*, m.name, m.price, m.category, m.image, m.description, m.available
        FROM order_items oi
        JOIN menu_items m ON oi.menu_item_id = m.id
        WHERE oi.order_id = ?
      `, [order.id]);
      order.items = items.map((item: any) => ({
        menuItem: {
          id: item.menu_item_id,
          name: item.name,
          price: item.price,
          category: item.category,
          image: item.image,
          description: item.description,
          available: item.available
        },
        quantity: item.quantity
      }));
    }
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { customerName, customerPhone, tableNumber, items, total } = req.body;

    let [customers] = await connection.query<RowDataPacket[]>(
      'SELECT id FROM customers WHERE phone = ?',
      [customerPhone]
    );

    let customerId;
    if (customers.length === 0) {
      const [result] = await connection.query<ResultSetHeader>(
        'INSERT INTO customers (name, phone) VALUES (?, ?)',
        [customerName, customerPhone]
      );
      customerId = result.insertId;
    } else {
      customerId = customers[0].id;
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const [orderResult] = await connection.query<ResultSetHeader>(
      'INSERT INTO orders (order_number, customer_id, table_number, total, status) VALUES (?, ?, ?, ?, ?)',
      [orderNumber, customerId, tableNumber, total, 'pending']
    );

    const orderId = orderResult.insertId;

    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.menuItemId, item.quantity, item.price]
      );
    }

    await connection.query(
      'UPDATE customers SET total_orders = total_orders + 1, total_spent = total_spent + ?, last_order_date = CURDATE() WHERE id = ?',
      [total, customerId]
    );

    await connection.commit();
    
    const [newOrder] = await connection.query<RowDataPacket[]>(`
      SELECT o.*, c.name as customerName, c.phone as customerPhone
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      WHERE o.id = ?
    `, [orderId]);
    
    console.log('Emitting newOrder event:', newOrder[0]);
    io.emit('newOrder', { ...newOrder[0], items: items.map((item: any) => ({
      menuItem: { id: item.menuItemId, name: item.name, price: item.price },
      quantity: item.quantity
    })) });
    
    res.status(201).json({ id: orderId, orderNumber, customerId, tableNumber, total, status: 'pending' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    connection.release();
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    res.json({ id, status });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};
