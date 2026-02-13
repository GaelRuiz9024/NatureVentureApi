import { pool } from '../helpers/mysql-config.js';
import jwt from 'jsonwebtoken'
import axios from 'axios';


const login = async (req, res) => {
  const { gamertag, email } = req.body;

  if (!gamertag || !email ) {
    return res.status(400).json({ token: null, message: 'Faltan datos: gamertag, email ' });
  }

  try {
    const sql = 'SELECT id, gamertag, dinero, nivel FROM usuario WHERE gamerTag = ? AND email = ?';
    const [rows] = await pool.query(sql, [gamertag, email]);

    let token = '';
    let result = {};

    if (rows.length === 1) {
      // Usuario autenticado correctamente
      token = jwt.sign({ email: email, gamertag: gamertag }, process.env.KEYPHRASE, { expiresIn: 7200 });
      result = {
        token: token,
        message: 'Usuario autenticado correctamente',
        usuario: rows[0]
      };
    } else {
      return res.status(500).json({ error: 'El usuario no existe' });
    }

    res.json(result);

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ token: null, message: 'Error al intentar hacer login' });
  }
};


const aulifyLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Faltan datos: email y/o password' });
    }

    const response = await axios.post(
      'https://www.aulify.mx/aulifyLogin',
      { email, password },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'tec_api_KdZRQLUyMEJJHDqztZilqg'
        }
      }
    );

    return res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Error en aulifyLogin:', error);
    return res.status(500).json({ error: 'Error al autenticar con Aulify' });
  }
};

export { login,aulifyLogin };