import { pool } from '../helpers/mysql-config.js';

const checkUserExists = async (req, res) => {
    try {
      const { email } = req.query;
  
      if (!email) {
        return res.status(400).json({ exists: false, error: 'Email requerido' });
      }
  
      const [rows] = await pool.query(
        'SELECT id, gamerTag FROM usuario WHERE email = ?',
        [email]
      );
  
      const exists = rows.length > 0;
  
      if (exists) {
        const usuario = {
          id: rows[0].id,
          gamertag: rows[0].gamerTag  // Renombramos gamerTag a gamertag
        };
        return res.status(200).json({ 
          exists: true, 
          usuario 
        });
      } else {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
    } catch (error) {
      console.error('Error al verificar si el usuario existe:', error);
      return res.status(500).json({ exists: false, error: 'Error en el servidor' });
    }
  };

  const getUserInfo = async (req, res) => {
    try {
      const { userId, email } = req.query;
  
      let query = '';
      let param = '';
  
      if (userId) {
        query = 'SELECT id, usuario, nivel, email, gamerTag, dinero FROM usuario WHERE id = ?';
        param = userId;
      } else if (email) {
        query = 'SELECT id, usuario, nivel, email, gamerTag, dinero FROM usuario WHERE email = ?';
        param = email;
      } else {
        return res.status(400).json({ error: 'Se requiere userId o email' });
      }
  
      const [rows] = await pool.query(query, [param]);
  
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
  
      return res.status(200).json(rows[0]);
    } catch (error) {
      console.error('Error al obtener información del usuario:', error);
      return res.status(500).json({ error: 'Error en el servidor' });
    }
  };

  const actualizarUsuario = async (req, res) => {
    try {
      const { id } = req.params;
      const { dinero, nivel } = req.body;
  
      if (!dinero || !nivel) {
        return res.status(400).json({ error: 'Faltan datos obligatorios: dinero y nivel' });
      }
  
      // Actualizar los campos en la tabla usuario
      const [updateResult] = await pool.query(
        'UPDATE usuario SET dinero = ?, nivel = ? WHERE id = ?',
        [dinero, nivel, id]
      );
  
      if (updateResult.affectedRows === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado o sin cambios' });
      }
  
      res.status(200).json({ message: 'Usuario actualizado correctamente' });
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      res.status(500).json({ error: 'Error interno al actualizar el usuario' });
    }
  };
  

  export{getUserInfo,checkUserExists,actualizarUsuario};
  
    