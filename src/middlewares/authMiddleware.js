const jwt = require('jsonwebtoken');

// Este middleware se pone ANTES de cualquier ruta que quieras proteger
// Verifica que el usuario mande un token JWT válido en el header de la petición
// Ejemplo de uso en una ruta: router.get('/datos', verificarToken, (req, res) => {...})

const verificarToken = (req, res, next) => {
    // El token llega en el header así: Authorization: Bearer eyJhbGci...
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({ mensaje: 'Acceso denegado. No se envió token.' });
    }

    // Separamos "Bearer" del token real
    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ mensaje: 'Formato de token inválido.' });
    }

    try {
        // Verificamos el token con nuestra clave secreta del .env
        const datosDecodificados = jwt.verify(token, process.env.JWT_SECRET);

        // Guardamos los datos del usuario en req.usuario para usarlos en la ruta
        req.usuario = datosDecodificados;

        // Todo bien, continuamos a la ruta
        next();
    } catch (error) {
        return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
    }
};

module.exports = { verificarToken };
