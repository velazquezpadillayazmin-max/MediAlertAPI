require('dotenv').config();
const mysql = require('mysql2');

// Creamos el pool de conexiones usando las variables del archivo .env
// Antes: los datos estaban escritos directamente ("hardcodeados") - eso es inseguro
// Ahora: se leen de process.env.DB_HOST, etc.
const pool = mysql.createPool({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verificamos al arrancar que la conexión funciona
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error al conectar con MySQL:', err.message);
    } else {
        console.log('✅ Conectado a MySQL: medialert_db');
        connection.release(); // Importante: liberar la conexión de vuelta al pool
    }
});

// Exportamos el pool con promesas para usar async/await en las rutas
module.exports = pool.promise();
