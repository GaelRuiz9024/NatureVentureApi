import { pool } from '../helpers/mysql-config.js';

// Ruta ejemplo: GET /mejoras-activas/:usuario_id
const getMejorasActivas = async (req, res) => {
  try {
    const { usuario_id } = req.params;

    if (!usuario_id) {
      return res.status(400).json({ error: 'Falta el ID del usuario' });
    }

    console.log("Usuario ID recibido por parámetro:", usuario_id);

    const [rows] = await pool.query(
      `SELECT 
        e.ubicacion,
        m.fechaInicio,
        m.horaInicio,
        m.duracion
      FROM mejoraestructura m
      JOIN estructura e ON m.estructura_id = e.id
      WHERE e.usuario_id = ? AND m.enCurso = TRUE`,
      [usuario_id]
    );

    const mejorasFormateadas = rows.map(mejora => {
      const fechaHora = new Date(`${mejora.fechaInicio.toISOString().split('T')[0]}T${mejora.horaInicio}`);
      return {
        ubicacion: mejora.ubicacion,
        fechaHoraInicio: fechaHora.toISOString(),
        duracion: mejora.duracion
      };
    });

    return res.json(mejorasFormateadas);
  } catch (error) {
    console.error("Error al obtener mejoras activas:", error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
const insertarMejoraActiva = async (req, res) => {
  try {
    const { usuario_id, estructura_id, fechaInicio, horaInicio, duracion } = req.body;

    if (!usuario_id || !estructura_id || !fechaInicio || !horaInicio || !duracion) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    // 1. Buscar la estructura por ubicacion y usuario_id
    const [estructuraRows] = await pool.query(
      'SELECT id FROM estructura WHERE ubicacion = ? AND usuario_id = ?',
      [estructura_id, usuario_id]
    );

    if (estructuraRows.length === 0) {
      return res.status(403).json({ error: 'No se encontró una estructura en esa ubicación para este usuario' });
    }

    const estructura_id1 = estructuraRows[0].id;

    // 2. Verificar si ya hay una mejora activa
    const [mejoraActiva] = await pool.query(
      'SELECT id FROM mejoraestructura WHERE estructura_id = ? AND enCurso = 1',
      [estructura_id1]
    );

    if (mejoraActiva.length > 0) {
      return res.status(409).json({ error: 'Ya hay una mejora activa para esta estructura' });
    }

    // 3. Insertar mejora
    await pool.query(
      `INSERT INTO mejoraestructura (estructura_id, fechaInicio, horaInicio, duracion, enCurso)
       VALUES (?, ?, ?, ?, 1)`,
      [estructura_id1, fechaInicio, horaInicio, duracion]
    );

    res.status(201).json({ message: 'Mejora insertada correctamente' });
  } catch (error) {
    console.error('Error al insertar mejora activa:', error);
    res.status(500).json({ error: 'Error interno al insertar la mejora' });
  }
};

const finalizarMejoraActiva = async (req, res) => {
  try {
    const { usuario_id, ubicacion } = req.body;

    if (!usuario_id || !ubicacion) {
      return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    // 1. Buscar la estructura por ubicacion y usuario_id
    const [estructuraRows] = await pool.query(
      'SELECT id FROM estructura WHERE ubicacion = ? AND usuario_id = ?',
      [ubicacion, usuario_id]
    );

    if (estructuraRows.length === 0) {
      return res.status(403).json({ error: 'No se encontró una estructura en esa ubicación para este usuario' });
    }

    const estructura_id = estructuraRows[0].id;

    // 2. Actualizar la mejora activa a enCurso = 0
    const [updateResult] = await pool.query(
      'UPDATE mejoraestructura SET enCurso = 0 WHERE estructura_id = ? AND enCurso = 1',
      [estructura_id]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(404).json({ error: 'No hay mejoras activas para finalizar en esta estructura' });
    }

    res.status(200).json({ message: 'Mejora finalizada correctamente' });
  } catch (error) {
    console.error('Error al finalizar mejora activa:', error);
    res.status(500).json({ error: 'Error interno al finalizar la mejora' });
  }
};


export { getMejorasActivas, insertarMejoraActiva, finalizarMejoraActiva };
