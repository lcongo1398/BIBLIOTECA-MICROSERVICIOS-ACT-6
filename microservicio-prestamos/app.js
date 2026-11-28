// ======================================================
// MICROSERVICIO: GESTIÓN DE PRÉSTAMOS
// Autor: [grupo App_0 Luis Congo,Juan Minaya,Ricardo Alvarez]
// Descripción: Servicio independiente para gestionar préstamos
// VALIDA contra Usuarios y Libros antes de registrar
// Puerto de ejecución: 3003
// ======================================================

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const axios = require('axios');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar a base de datos
const db = new sqlite3.Database('prestamos.db', (err) => {
    if (err) console.error('❌ Error BD Préstamos:', err.message);
    else console.log('✅ Conectado a BD Préstamos');
});

// Crear tabla
db.run(`
    CREATE TABLE IF NOT EXISTS prestamos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        libro_id INTEGER NOT NULL,
        fecha_prestamo DATE DEFAULT CURRENT_DATE,
        fecha_devolucion DATE,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
        FOREIGN KEY (libro_id) REFERENCES libros(id)
    )
`);

// Endpoints
app.get('/prestamos', (req, res) => {
    db.all('SELECT * FROM prestamos ORDER BY fecha_prestamo DESC', [], (err, filas) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(filas);
    });
});

app.get('/prestamos/historial-completo', (req, res) => {
    db.all('SELECT * FROM prestamos ORDER BY fecha_prestamo DESC', [], (err, filas) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(filas);
    });
});

app.post('/prestamos', async (req, res) => {
    const { usuario_id, libro_id } = req.body;
    
    if (!usuario_id || !libro_id) {
        return res.status(400).json({ error: 'ID de usuario y ID de libro son obligatorios' });
    }

    try {
        // Validar que el usuario exista
        const usuarioRes = await axios.get(`http://localhost:3001/usuarios/${usuario_id}`);
        if (!usuarioRes.data) return res.status(404).json({ error: 'El usuario no existe' });

        // Validar que el libro exista y esté disponible
        const libroRes = await axios.get(`http://localhost:3002/libros/${libro_id}`);
        if (!libroRes.data) return res.status(404).json({ error: 'El libro no existe' });
        if (libroRes.data.disponible !== 1) return res.status(400).json({ error: 'El libro NO está disponible' });

        // Registrar el préstamo
        db.run('INSERT INTO prestamos (usuario_id, libro_id) VALUES (?, ?)',
            [usuario_id, libro_id], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                
                // Marcar libro como no disponible
                axios.put(`http://localhost:3002/libros/${libro_id}/disponibilidad`, { disponible: 0 })
                    .catch(err => console.log('⚠️ No se pudo actualizar el libro:', err.message));
                
                res.status(201).json({ 
                    mensaje: 'Préstamo registrado con éxito',
                    prestamo: { id: this.lastID, usuario_id, libro_id, fecha_prestamo: new Date().toISOString().split('T')[0] }
                });
            });
    } catch (error) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: error.response.data.error || 'Usuario o libro no encontrado' });
        }
        res.status(500).json({ error: 'Error al validar los datos' });
    }
});

app.put('/prestamos/:id/devolucion', (req, res) => {
    const { id } = req.params;
    db.run('UPDATE prestamos SET fecha_devolucion = DATE("now") WHERE id = ? AND fecha_devolucion IS NULL', [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Préstamo no encontrado o ya devuelto' });
        res.json({ mensaje: 'Devolución registrada', fecha_devolucion: new Date().toLocaleDateString() });
    });
});

// Iniciar servidor
const PUERTO = 3003;
app.listen(PUERTO, () => {
    console.log(`🚀 Microservicio Préstamos corriendo en http://localhost:${PUERTO}`);
});