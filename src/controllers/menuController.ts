import { Request, Response } from 'express';
import { pool } from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const getMenuItems = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM menu_items ORDER BY category, name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
};

export const createMenuItem = async (req: Request, res: Response) => {
  try {
    const { name, price, category, description, available } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '/images/placeholder.svg';
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO menu_items (name, price, category, image, description, available) VALUES (?, ?, ?, ?, ?, ?)',
      [name, price, category, image, description, available ?? true]
    );
    res.status(201).json({ id: result.insertId, name, price, category, image, description, available });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create menu item' });
  }
};

export const updateMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, price, category, description, available } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
    await pool.query(
      'UPDATE menu_items SET name=?, price=?, category=?, image=?, description=?, available=? WHERE id=?',
      [name, price, category, image, description, available, id]
    );
    res.json({ id, name, price, category, image, description, available });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update menu item' });
  }
};

export const deleteMenuItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM menu_items WHERE id=?', [id]);
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
};
