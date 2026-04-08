const express = require('express');
const router = express.Router();
const db = require('../config/db'); // ✅ Ruta corregida

// ============================================================
// 1. AGREGAR PROGRAMACIÓN DE HORARIO
// POST /api/programacion/agregar
// Body: { id_medicamento_fk, hora_primera_toma, frecuencia_horas, dias_semana }
// ============================================================
router.post('/agregar', async (req, res) => {
    const { id_medicamento_fk, hora_primera_toma, frecuencia_horas, dias_semana } = req.body;

    if (!id_medicamento_fk || !hora_primera_toma || !frecuencia_horas || !dias_semana) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const query = 'INSERT INTO programacion_horarios (id_medicamento_fk, hora_primera_toma, frecuencia_horas, dias_semana) VALUES (?, ?, ?, ?)';
    try {
        const [result] = await db.query(query, [id_medicamento_fk, hora_primera_toma, frecuencia_horas, dias_semana]);
        res.status(201).json({ 
            mensaje: 'Programación guardada exitosamente',
            idProgramacion: result.insertId
        });
    } catch (err) {
        console.error('Error al agregar programación:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 2. OBTENER PROGRAMACIÓN DE UN MEDICAMENTO
// GET /api/programacion/medicamento/:idMedicamento
// ============================================================
router.get('/medicamento/:idMedicamento', async (req, res) => {
    const { idMedicamento } = req.params;
    try {
        const [results] = await db.query(
            'SELECT * FROM programacion_horarios WHERE id_medicamento_fk = ?',
            [idMedicamento]
        );
        res.json(results);
    } catch (err) {
        console.error('Error al obtener programación:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 3. ELIMINAR PROGRAMACIÓN
// DELETE /api/programacion/eliminar/:id
// ============================================================
router.delete('/eliminar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM programacion_horarios WHERE idProgramacion = ?', [id]);
        res.json({ mensaje: 'Programación eliminada exitosamente' });
    } catch (err) {
        console.error('Error al eliminar programación:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
