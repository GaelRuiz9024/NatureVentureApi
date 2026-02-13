import { pool } from '../helpers/mysql-config.js';
import axios from 'axios';
const spendCoins = async (req, res) => {
    try {
      const { coins } = req.body;
      const token = req.headers.authorization;
  
      if (!coins || !token) {
        return res.status(400).json({ error: 'Faltan datos: coins y/o token' });
      }
  
      const response = await axios.post(
        'https://www.aulify.mx/spendCoins',
        { coins },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': 'tec_api_KdZRQLUyMEJJHDqztZilqg',
            'Authorization': token
          }
        }
      );
  
      return res.status(response.status).json(response.data);
    } catch (error) {
      console.error('Error en spendCoins:', error.response?.data || error.message);
      return res.status(500).json({ error: 'Error al gastar monedas' });
    }
  };
  
  // Obtener monedas
  const getCoins = async (req, res) => {
    try {
      const token = req.headers.authorization;
  
      if (!token) {
        return res.status(400).json({ error: 'Falta el token de autorización' });
      }
  
      const response = await axios.get('https://www.aulify.mx/getCoins', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token,
          'x-api-key': 'tec_api_KdZRQLUyMEJJHDqztZilqg',
        }
      });
  
      return res.status(response.status).json(response.data);
    } catch (error) {
      console.error('Error en getCoins:', error.response?.data || error.message);
      return res.status(500).json({ error: 'Error al obtener monedas' });
    }
  };

  export { getCoins,spendCoins };