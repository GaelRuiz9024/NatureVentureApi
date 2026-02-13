import { pool } from '../helpers/mysql-config.js';

const getEstructurasPorUsuario = async (req, res) => {
  try {
    const { usuario_id } = req.params;

    if (!usuario_id) {
      return res.status(400).json({ error: 'Falta el ID del usuario' });
    }

    const [rows] = await pool.query(
      `SELECT 
        e.ubicacion,
        t.nombre AS tipoEstructura,
        t.descripcion,
        e.nivel
      FROM estructura e
      JOIN tipoestructura t ON e.idTipoEstructura = t.id
      WHERE e.usuario_id = ?`,
      [usuario_id]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener estructuras:', error);
    res.status(500).json({ error: 'Error al obtener estructuras del usuario' });
  }
};

const actualizarEstructurasPorUsuario = async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const estructuras = req.body.structures; // se espera un array de estructuras

    if (!usuario_id || !Array.isArray(estructuras)) {
      return res.status(400).json({ error: 'Faltan datos o el formato es incorrecto' });
    }

    // Función para convertir el tipo de estructura a su ID correspondiente
    const convertirTipoEstructuraAId = (tipo) => {
      if (typeof tipo === 'number') return tipo; // Si ya es un número, lo retornamos
      
      // Mapa de conversión de strings a IDs
      const tiposMap = {
        'Establo': 1,
        'Cultivo': 2,
        'BuildabHousele': 3,
        'Buildable': 4
        // Añade más mapeos según sea necesario
      };
      
      return tiposMap[tipo] || 0; // Retorna el ID correspondiente o 0 si no existe
    };

    const actualizaciones = estructuras.map(async (estructura) => {
      const { ubicacion, nivel } = estructura;
      // Convertimos el tipo a ID si es necesario
      const tipoEstructuraId = convertirTipoEstructuraAId(estructura.tipoEstructura);

      if (!ubicacion || nivel === undefined) {
        throw new Error('Cada estructura debe tener ubicación y nivel');
      }

      await pool.query(
        `UPDATE estructura 
         SET nivel = ?, idTipoEstructura = ?
         WHERE usuario_id = ? AND ubicacion = ?`,
        [nivel, tipoEstructuraId, usuario_id, ubicacion]
      );
    });

    await Promise.all(actualizaciones);

    res.status(200).json({ mensaje: 'Estructuras actualizadas correctamente' });
  } catch (error) {
    console.error('Error al actualizar estructuras:', error);
    res.status(500).json({ error: 'Error al actualizar estructuras del usuario' });
  }
};


const reiniciarEstructuraRandom = async (req, res) => {
  try {
    const { usuario_id } = req.params;

    if (!usuario_id) {
      return res.status(400).json({ error: 'Falta el ID del usuario' });
    }

    // Ubicaciones válidas entre B1 y D3
    const ubicacionesValidas = ['A2', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3', 'D1', 'D2', 'D3'];

    // Buscar estructuras válidas con nivel > 0
    const [estructuras] = await pool.query(
      `SELECT id, ubicacion 
       FROM estructura 
       WHERE usuario_id = ? 
         AND ubicacion IN (?) 
         AND nivel != 0`,
      [usuario_id, ubicacionesValidas]
    );

    if (estructuras.length === 0) {
      return res.status(404).json({ error: 'No hay estructuras con nivel distinto de 0 en ese rango' });
    }

    // Elegir una aleatoria
    const estructuraRandom = estructuras[Math.floor(Math.random() * estructuras.length)];

    // Actualizar su nivel a 0 y tipo de estructura a 4
    await pool.query(
      `UPDATE estructura 
       SET nivel = 0, idTipoEstructura = 4 
       WHERE id = ?`,
      [estructuraRandom.id]
    );

    // Actualizar el estado a 0 en la tabla cultivo
    await pool.query(
      `UPDATE cultivo 
       SET estado = 0 
       WHERE usuario_id = ? AND ubicacion = ?`,
      [usuario_id, estructuraRandom.ubicacion]
    );

    res.status(200).json({
      mensaje: 'Estructura y cultivo actualizados correctamente',
      estructuraModificada: estructuraRandom.ubicacion
    });
  } catch (error) {
    console.error('Error al reiniciar estructura:', error);
    res.status(500).json({ error: 'Error al reiniciar nivel de estructura' });
  }
};



export { getEstructurasPorUsuario, actualizarEstructurasPorUsuario,reiniciarEstructuraRandom };
