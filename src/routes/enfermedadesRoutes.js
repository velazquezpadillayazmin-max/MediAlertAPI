const express = require('express');
const router = express.Router();
const db = require('../config/db'); // ✅ Ruta corregida a su nueva ubicación

// ============================================================
// 1. AGREGAR ENFERMEDAD
// POST /api/enfermedades/agregar
// Body: { id_usuario_fk, nombre_enfermedad, descripcion, fecha_diagnostico }
// ============================================================
router.post('/agregar', async (req, res) => {
    const { id_usuario_fk, nombre_enfermedad, descripcion, fecha_diagnostico } = req.body;

    if (!id_usuario_fk || !nombre_enfermedad) {
        return res.status(400).json({ error: 'id_usuario_fk y nombre_enfermedad son obligatorios' });
    }

    const query = 'INSERT INTO enfermedades (id_usuario_fk, nombre_enfermedad, descripcion, fecha_diagnostico) VALUES (?, ?, ?, ?)';
    try {
        const [result] = await db.query(query, [id_usuario_fk, nombre_enfermedad, descripcion, fecha_diagnostico]);
        res.status(201).json({ 
            mensaje: 'Enfermedad agregada exitosamente',
            idEnfermedad: result.insertId
        });
    } catch (err) {
        console.error('Error al agregar enfermedad:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 2. OBTENER ENFERMEDADES DE UN USUARIO
// GET /api/enfermedades/:idUsuario
// ============================================================
router.get('/:idUsuario', async (req, res) => {
    const { idUsuario } = req.params;
    const query = 'SELECT * FROM enfermedades WHERE id_usuario_fk = ? ORDER BY idEnfermedad DESC';
    try {
        const [results] = await db.query(query, [idUsuario]);
        res.json(results);
    } catch (err) {
        console.error('Error al obtener enfermedades:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 3. EDITAR ENFERMEDAD
// PUT /api/enfermedades/editar/:id
// Body: { nombre_enfermedad, descripcion, fecha_diagnostico }
// ============================================================
router.put('/editar/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre_enfermedad, descripcion, fecha_diagnostico } = req.body;
    const query = 'UPDATE enfermedades SET nombre_enfermedad = ?, descripcion = ?, fecha_diagnostico = ? WHERE idEnfermedad = ?';
    try {
        await db.query(query, [nombre_enfermedad, descripcion, fecha_diagnostico, id]);
        res.json({ mensaje: 'Enfermedad actualizada exitosamente' });
    } catch (err) {
        console.error('Error al editar enfermedad:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 4. ELIMINAR ENFERMEDAD
// DELETE /api/enfermedades/eliminar/:id
// ============================================================
router.delete('/eliminar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM enfermedades WHERE idEnfermedad = ?', [id]);
        res.json({ mensaje: 'Enfermedad eliminada exitosamente' });
    } catch (err) {
        console.error('Error al eliminar enfermedad:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
