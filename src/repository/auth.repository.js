const pool = require('../config/db');

const buscarUsuarioActivoPorCorreo = async (correo) => {
    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre,
            u.correo,
            u.password_hash,
            r.nombre AS rol
         FROM usuarios u
         INNER JOIN roles r ON u.rol_id = r.id
         WHERE LOWER(u.correo) = LOWER($1)
           AND u.activo = TRUE`,
        [correo]
    );

    return resultado.rows[0] || null;
};

const buscarUsuarioActivoPorId = async (id) => {
    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre,
            u.correo,
            r.nombre AS rol
         FROM usuarios u
         INNER JOIN roles r ON u.rol_id = r.id
         WHERE u.id = $1
           AND u.activo = TRUE`,
        [id]
    );

    return resultado.rows[0] || null;
};

module.exports = {
    buscarUsuarioActivoPorCorreo,
    buscarUsuarioActivoPorId
};