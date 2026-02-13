import { pool } from '../helpers/mysql-config.js';
// GET /api/pasos/:usuario_id
const getPasosPorUsuario = async (req, res) => {
    try {
      const { usuario_id } = req.params;
  
      if (!usuario_id) {
        return res.status(400).json({ error: 'Falta el ID del usuario' });
      }
  
      const [rows] = await pool.query(
        `SELECT paso1, paso2, paso3, paso4, paso5, paso6, paso7, paso8, paso9, paso10, paso11, paso12, paso13, paso14, paso15
         FROM tutorial
         WHERE usuario_id = ?`,
        [usuario_id]
      );
  
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Usuario no encontrado' });
      }
  
      res.status(200).json(rows[0]);
    } catch (error) {
      console.error('Error al obtener pasos:', error);
      res.status(500).json({ error: 'Error al obtener pasos del usuario' });
    }
  };
// PUT /api/pasos/:usuario_id
const actualizarPasosPorUsuario = async (req, res) => {
    try {
      const { usuario_id } = req.params;
      const pasos = req.body; // Espera un objeto con los campos paso1 a paso15
  
      if (!usuario_id || Object.keys(pasos).length === 0) {
        return res.status(400).json({ error: 'Faltan datos o el formato es incorrecto' });
      }
  
      const campos = [];
      const valores = [];
  
      for (let i = 1; i <= 15; i++) {
        const key = `paso${i}`;
        if (pasos.hasOwnProperty(key)) {
          campos.push(`${key} = ?`);
          valores.push(pasos[key]);
        }
      }
  
      if (campos.length === 0) {
        return res.status(400).json({ error: 'No se proporcionaron pasos para actualizar' });
      }
  
      valores.push(usuario_id);
  
      await pool.query(
        `UPDATE tutorial SET ${campos.join(', ')} WHERE usuario_id = ?`,
        valores
      );
  
      res.status(200).json({ mensaje: 'Pasos actualizados correctamente' });
    } catch (error) {
      console.error('Error al actualizar pasos:', error);
      res.status(500).json({ error: 'Error al actualizar los pasos del usuario' });
    }
  };
  export { actualizarPasosPorUsuario,getPasosPorUsuario };
    