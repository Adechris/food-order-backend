import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const getSettings = async (req: Request, res: Response) => {
  try {
    res.json({
      whatsappNumber: process.env.WHATSAPP_NUMBER || '2348012345678',
      restaurantName: process.env.RESTAURANT_NAME || 'Saveur Restaurant'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const { whatsappNumber, restaurantName } = req.body;
    const envPath = path.join(__dirname, '../../.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    envContent = envContent.replace(/WHATSAPP_NUMBER=.*/g, `WHATSAPP_NUMBER=${whatsappNumber}`);
    envContent = envContent.replace(/RESTAURANT_NAME=.*/g, `RESTAURANT_NAME=${restaurantName}`);
    
    fs.writeFileSync(envPath, envContent);
    
    process.env.WHATSAPP_NUMBER = whatsappNumber;
    process.env.RESTAURANT_NAME = restaurantName;
    
    res.json({ whatsappNumber, restaurantName });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
};
