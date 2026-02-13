import { pool } from '../helpers/mysql-config.js';
const getCultivos = async (req, res) => {
    try {
      const { usuario_id } = req.params;
  
      if (!usuario_id) {
        return res.status(400).json({ error: 'Falta el ID del usuario' });
      }
  
      const [rows] = await pool.query(
        `SELECT * FROM cultivo WHERE usuario_id = ? AND estado = 1`,
        [usuario_id]
      );
  
      res.status(200).json(rows);
    } catch (error) {
      console.error('Error al obtener cultivos:', error);
      res.status(500).json({ error: 'Error al obtener cultivos del usuario' });
    }
  };
  const insertarCultivo = async (req, res) => {
    try {
      const { usuario_id } = req.params;
      const {
        ubicacion,
        duracionSegundos,
        final,
        ganancias,
        numeroPrefab,
        tipo
      } = req.body;
  
      if (
        usuario_id === undefined ||
        ubicacion === undefined ||
        duracionSegundos === undefined ||
        final === undefined ||
        ganancias === undefined ||
        numeroPrefab === undefined ||
        tipo === undefined
      ) {
        return res.status(400).json({ error: 'Faltan datos requeridos' });
      }
      
  
      await pool.query(
        `INSERT INTO cultivo (
          usuario_id, ubicacion, duracionSegundos, final, ganancias, numeroPrefab, tipo
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [usuario_id, ubicacion, duracionSegundos, final, ganancias, numeroPrefab, tipo]
      );
  
      res.status(201).json({ mensaje: 'Cultivo insertado correctamente' });
    } catch (error) {
      console.error('Error al insertar cultivo:', error);
      res.status(500).json({ error: 'Error al insertar cultivo' });
    }
  };
  const desactivarCultivo = async (req, res) => {
    try {
      const { usuario_id } = req.params;
      const { ubicacion } = req.body;
  
      if (!usuario_id || !ubicacion) {
        return res.status(400).json({ error: 'Faltan datos requeridos' });
      }
  
      const [result] = await pool.query(
        `UPDATE cultivo SET estado = 0 
         WHERE usuario_id = ? AND ubicacion = ? AND estado = 1`,
        [usuario_id, ubicacion]
      );
  
      if (result.affectedRows === 0) {
        return res.status(404).json({ mensaje: 'No se encontró un cultivo activo con esa ubicación' });
      }
  
      res.status(200).json({ mensaje: 'Cultivo desactivado correctamente' });
    } catch (error) {
      console.error('Error al desactivar cultivo:', error);
      res.status(500).json({ error: 'Error al desactivar cultivo' });
    }
  };
  export {
    getCultivos,
    insertarCultivo,
    desactivarCultivo
  };
        