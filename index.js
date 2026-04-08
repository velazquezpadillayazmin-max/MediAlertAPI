require('dotenv').config();
const express = require('express');
const cors = require('cors');

// ✅ CORREGIDO: Antes las rutas apuntaban a './src/routes/...' pero los archivos
//    estaban en la raíz. Ahora están organizados en su carpeta correcta: src/routes/
const authRoutes         = require('./src/routes/authRoutes');
const enfermedadesRoutes = require('./src/routes/enfermedadesRoutes');
const medicamentosRoutes = require('./src/routes/medicamentosRoutes');  // ✅ Renombrado de medicamentos.js
const programacionRoutes = require('./src/routes/programacionRoutes');  // ✅ Renombrado de programacion.js
const historialRoutes    = require('./src/routes/historialRoutes');

const app = express();

// Middlewares globales
app.use(cors());            // Permite peticiones desde la app Android
app.use(express.json());    // Permite recibir JSON en el body de las peticiones

// ============================================================
// RUTAS DE LA API
// ============================================================
app.use('/api/auth',          authRoutes);
app.use('/api/enfermedades',  enfermedadesRoutes);
app.use('/api/medicamentos',  medicamentosRoutes);
app.use('/api/programacion',  programacionRoutes);
app.use('/api/historial',     historialRoutes);

// Ruta raíz para verificar que el servidor está vivo
app.get('/', (req, res) => {
    res.send('🚀 API de MediAlert funcionando al 100%');
});

// Iniciar el servidor en el puerto del .env (o 3000 por defecto)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor MediAlert corriendo en http://localhost:${PORT}`);
});
