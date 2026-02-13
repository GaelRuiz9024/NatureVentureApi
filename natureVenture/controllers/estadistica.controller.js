import { pool } from '../helpers/mysql-config.js';
import { DateTime } from 'luxon'; // Importa luxon

// Registrar estadística
const registrarEstadistica = async (req, res) => {
  try {
    const { usuario_id, idTipoEstadistica, valor } = req.body;

    if (!usuario_id || !idTipoEstadistica || valor === undefined) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    const plantasMap = {
      'Lechuga': 1,
      'Maiz': 2,
      'Brocoli': 3
    };

    const animalesMap = {
      'Gallina': 1,
      'Vaca': 2,
      'Cerdo': 3
    };

    let valorConvertido = valor;

    if (idTipoEstadistica === 4) {
      valorConvertido = plantasMap[valor] ?? null;
    } else if (idTipoEstadistica === 5) {
      valorConvertido = animalesMap[valor] ?? null;
    }

    if (valorConvertido === null) {
      return res.status(400).json({ error: 'Valor no válido para el tipo de estadística' });
    }

    // Obtener fecha y hora en la zona horaria de Ciudad de México
    const ahoraCDMX = DateTime.now().setZone('America/Mexico_City');
    const fechaActual = ahoraCDMX.toFormat('yyyy-MM-dd');
    const horaActual = ahoraCDMX.toFormat('HH:mm:ss');

    const [result] = await pool.query(
      'INSERT INTO estadistica (usuario_id, idTipoEstadistica, valor, fecha, hora) VALUES (?, ?, ?, ?, ?)',
      [usuario_id, idTipoEstadistica, valorConvertido, fechaActual, horaActual]
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Estadística registrada correctamente'
    });
  } catch (error) {
    console.error('Error al registrar estadística:', error);
    res.status(500).json({ error: 'Error al registrar estadística' });
  }
};



// Obtener top 10 usuarios
const getTopUsers = async (req, res) => {
  try {
    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // JavaScript months are 0-indexed
    const currentYear = now.getFullYear();
    
    const [rows] = await pool.query(`
      SELECT u.id, u.usuario AS nickname, SUM(e.valor) AS tiempo, u.nivel, u.dinero
      FROM usuario u
      JOIN estadistica e ON u.id = e.usuario_id
      WHERE e.idTipoEstadistica = 1
        AND MONTH(e.fecha) = ?
        AND YEAR(e.fecha) = ?
      GROUP BY u.id
      ORDER BY tiempo DESC
      LIMIT 10
    `, [currentMonth, currentYear]);
    
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener los usuarios top:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};
// Obtener estadísticas individuales con animales y plantas descubiertos
const getUserStats = async (req, res) => {
  try {
    const { userId } = req.params;

    // Obtener estadísticas básicas del usuario
    const [result] = await pool.query(`
      SELECT 
        u.nivel,
        u.dinero,
        (SELECT SUM(valor) FROM estadistica WHERE usuario_id = ? AND idTipoEstadistica = 2) AS defensas,
        (SELECT SUM(valor) FROM estadistica WHERE usuario_id = ? AND idTipoEstadistica = 3) AS powerups,
        (SELECT COUNT(DISTINCT valor) FROM estadistica WHERE usuario_id = ? AND idTipoEstadistica = 4) AS animales,
        (SELECT COUNT(DISTINCT valor) FROM estadistica WHERE usuario_id = ? AND idTipoEstadistica = 5) AS plantas
      FROM usuario u
      WHERE u.id = ?
    `, [userId, userId, userId, userId, userId]);

    if (result.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const stats = result[0];

    // Obtener IDs únicos de animales descubiertos
    const [animalesRows] = await pool.query(`
      SELECT DISTINCT valor FROM estadistica 
      WHERE usuario_id = ? AND idTipoEstadistica = 4
    `, [userId]);

    // Obtener IDs únicos de plantas descubiertas
    const [plantasRows] = await pool.query(`
      SELECT DISTINCT valor FROM estadistica 
      WHERE usuario_id = ? AND idTipoEstadistica = 5
    `, [userId]);

    stats.animalesDescubiertos = animalesRows.map(row => row.valor);
    stats.plantasDescubiertas = plantasRows.map(row => row.valor);

    res.status(200).json(stats);
  } catch (error) {
    console.error('Error al obtener estadísticas del usuario:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};


// Obtener resumen semanal
const getWeeklySummary = async (req, res) => {
  try {
    const { userId } = req.params;

    const [rows] = await pool.query(`
      SELECT 
        DAYNAME(fecha) AS dia,
        SUM(valor) AS total
      FROM estadistica
      WHERE usuario_id = ?
        AND idTipoEstadistica = 1
        AND fecha >= CURDATE() - INTERVAL 6 DAY
      GROUP BY fecha
      ORDER BY fecha
    `, [userId]);

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener resumen semanal:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

export { registrarEstadistica, getTopUsers, getUserStats, getWeeklySummary };
