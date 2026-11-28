require('dotenv').config();

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        await pool.query('SELECT 1');

        console.log('PostgreSQL conectado correctamente');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Kaiju Backend ejecutándose en el puerto ${PORT}`);
        });
    } catch (error) {
        console.error(
            'No se pudo iniciar el backend:',
            error.message
        );

        process.exitCode = 1;
        await pool.end();
    }
}

iniciarServidor();