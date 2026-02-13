import { pool } from '../helpers/mysql-config.js';

const register = async (req, res) => {
  try {
    const { usuario, nivel = 1, email, gamertag } = req.body;

    if (!usuario || !email || !gamertag) {
      return res.status(400).json({ error: 'Faltan datos obligatorios: usuario, gamertag o email' });
    }

    // Verificamos si ya existe un usuario con el mismo gamertag o email
    const [existing] = await pool.query(
      'SELECT id FROM usuario WHERE gamerTag = ? OR email = ?',
      [gamertag, email]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'El gamertag o email ya están registrados' });
    }

    // Insertar nuevo usuario
    const [result] = await pool.query(
      'INSERT INTO usuario (usuario, nivel, email, gamerTag) VALUES (?, ?, ?, ?)',
      [usuario, nivel, email, gamertag]
    );

    res.status(201).json({ mensaje: 'Usuario registrado con éxito', idUsuario: result.insertId });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({ error: 'Error al intentar registrar usuario' });
  }
};

export { register };
