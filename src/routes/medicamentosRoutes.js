const express = require('express');
const router = express.Router();
const db = require('../config/db'); // ✅ Ruta corregida

// ============================================================
// 1. AGREGAR MEDICAMENTO
// POST /api/medicamentos/agregar
// Body: { idUsuario, nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento }
// ============================================================
router.post('/agregar', async (req, res) => {
    const { idUsuario, nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento } = req.body;

    if (!idUsuario || !nombre_medicamento || !tipo_presentacion || !dosis || !categoria || !estado_medicamento) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const query = 'INSERT INTO medicamentos (id_usuario_fk, nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento) VALUES (?, ?, ?, ?, ?, ?)';
    try {
        const [result] = await db.query(query, [idUsuario, nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento]);
        res.status(201).json({ 
            idMedicamento: result.insertId, 
            id_usuario_fk: idUsuario, 
            nombre_medicamento, 
            tipo_presentacion, 
            dosis, 
            categoria, 
            estado_medicamento 
        });
    } catch (err) {
        console.error('Error al agregar medicamento:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 2. OBTENER MEDICAMENTOS DE UN USUARIO
// GET /api/medicamentos/usuario/:idUsuario
// ============================================================
router.get('/usuario/:idUsuario', async (req, res) => {
    const { idUsuario } = req.params;
    try {
        const [results] = await db.query(
            'SELECT * FROM medicamentos WHERE id_usuario_fk = ? ORDER BY idMedicamento DESC', 
            [idUsuario]
        );
        res.json(results);
    } catch (err) {
        console.error('Error al obtener medicamentos:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 3. EDITAR MEDICAMENTO
// PUT /api/medicamentos/editar/:id
// Body: { nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento }
// ============================================================
router.put('/editar/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento } = req.body;
    const query = 'UPDATE medicamentos SET nombre_medicamento = ?, tipo_presentacion = ?, dosis = ?, categoria = ?, estado_medicamento = ? WHERE idMedicamento = ?';
    try {
        await db.query(query, [nombre_medicamento, tipo_presentacion, dosis, categoria, estado_medicamento, id]);
        res.json({ mensaje: 'Medicamento actualizado exitosamente' });
    } catch (err) {
        console.error('Error al editar medicamento:', err);
        res.status(500).json({ error: err.message });
    }
});

// ============================================================
// 4. ELIMINAR MEDICAMENTO
// DELETE /api/medicamentos/eliminar/:id
// ============================================================
router.delete('/eliminar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM medicamentos WHERE idMedicamento = ?', [id]);
        res.json({ mensaje: 'Medicamento eliminado exitosamente' });
    } catch (err) {
        console.error('Error al eliminar medicamento:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
