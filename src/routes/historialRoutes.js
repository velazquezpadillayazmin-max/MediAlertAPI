const express = require('express');
const router = express.Router();
const db = require('../config/db'); // ✅ Ruta corregida

// ============================================================
// 1. OBTENER PRÓXIMAS DOSIS DEL DÍA
// GET /api/historial/proximas/:idUsuario
// Muestra los medicamentos pendientes de tomar hoy
// ============================================================
router.get('/proximas/:idUsuario', async (req, res) => {
    const { idUsuario } = req.params;
    const query = `
        SELECT 
            p.idProgramacion, 
            m.nombre_medicamento, 
            m.tipo_presentacion, 
            m.dosis, 
            p.hora_primera_toma, 
            p.frecuencia_horas 
        FROM programacion_horarios p
        INNER JOIN medicamentos m ON p.id_medicamento_fk = m.idMedicamento 
        WHERE m.id_usuario_fk = ?
        AND p.idProgramacion NOT IN (
            SELECT id_programacion_fk FROM historial_tomas 
            WHERE DATE(fecha_hora_real) = CURDATE() 
            AND estado = 'Tomado'
        )
        ORDER BY p.hora_primera_toma ASC`;
    try {
        const [results] = await db.query(query, [idUsuario]);
        res.json(results);
    } catch (err) {
        console.error('Error al obtener próximas dosis:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 2. REGISTRAR TOMA (Tomado / Posponer / Omitir)
// POST /api/historial/tomar
// Body: { id_programacion_fk, fecha_hora_programada, estado }
// estado puede ser: 'Tomado', 'Pospuesto', 'Omitido'
// ============================================================
router.post('/tomar', async (req, res) => {
    const { id_programacion_fk, fecha_hora_programada, estado } = req.body;

    if (!id_programacion_fk || !fecha_hora_programada || !estado) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    // Guardamos la fecha/hora real en formato México
    const fecha_real = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' }); 
    const query = 'INSERT INTO historial_tomas (id_programacion_fk, fecha_hora_programada, fecha_hora_real, estado) VALUES (?, ?, ?, ?)';
    try {
        await db.query(query, [id_programacion_fk, fecha_hora_programada, fecha_real, estado]);
        res.status(201).json({ mensaje: 'Registro guardado exitosamente' });
    } catch (err) {
        console.error('Error al registrar toma:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 3. OBTENER HISTORIAL COMPLETO DE UN USUARIO
// GET /api/historial/usuario/:idUsuario
// ============================================================
router.get('/usuario/:idUsuario', async (req, res) => {
    const { idUsuario } = req.params;
    const query = `
        SELECT h.*, m.nombre_medicamento 
        FROM historial_tomas h 
        JOIN programacion_horarios p ON h.id_programacion_fk = p.idProgramacion 
        JOIN medicamentos m ON p.id_medicamento_fk = m.idMedicamento 
        WHERE m.id_usuario_fk = ? 
        ORDER BY h.idToma DESC`;
    try {
        const [results] = await db.query(query, [idUsuario]);
        res.json(results);
    } catch (err) {
        console.error('Error al obtener historial:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 4. ELIMINAR UNA SOLA TOMA DEL HISTORIAL
// DELETE /api/historial/eliminar/:idToma
// ============================================================
router.delete('/eliminar/:idToma', async (req, res) => {
    const { idToma } = req.params;
    try {
        await db.query('DELETE FROM historial_tomas WHERE idToma = ?', [idToma]);
        res.json({ mensaje: 'Registro eliminado exitosamente' });
    } catch (err) {
        console.error('Error al eliminar toma:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 5. LIMPIAR TODO EL HISTORIAL DE UN USUARIO
// DELETE /api/historial/limpiar/:idUsuario
// ============================================================
router.delete('/limpiar/:idUsuario', async (req, res) => {
    const { idUsuario } = req.params;
    const query = `
        DELETE h FROM historial_tomas h
        JOIN programacion_horarios p ON h.id_programacion_fk = p.idProgramacion
        JOIN medicamentos m ON p.id_medicamento_fk = m.idMedicamento
        WHERE m.id_usuario_fk = ?`;
    try {
        await db.query(query, [idUsuario]);
        res.json({ mensaje: 'Historial limpiado exitosamente' });
    } catch (err) {
        console.error('Error al limpiar historial:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
