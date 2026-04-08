const express = require('express');
const router = express.Router();

// Importamos las funciones del controller que ya tienen bcrypt + JWT
// ✅ CORREGIDO: Antes authRoutes.js tenía el código de login directamente
//    y guardaba/comparaba contraseñas en TEXTO PLANO (sin encriptar) - ¡muy inseguro!
//    Ahora usamos el authController que encripta con bcrypt y genera tokens JWT
const { registrarUsuario, loginUsuario } = require('../controllers/authController');

// POST /api/auth/registro  → Crea un nuevo usuario (con contraseña encriptada)
router.post('/registro', registrarUsuario);

// POST /api/auth/login     → Inicia sesión (compara con bcrypt, devuelve JWT)
router.post('/login', loginUsuario);

module.exports = router;
