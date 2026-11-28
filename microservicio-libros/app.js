// ======================================================
// MICROSERVICIO: GESTIÓN DE LIBROS
// Autor: [grupo App_0 Luis Congo,Juan Minaya,Ricardo Alvarez]
// Descripción: Servicio independiente para gestionar libros
// Puerto de ejecución: 3002
// ======================================================

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar a base de datos
const db = new sqlite3.Database('libros.db', (err) => {
    if (err) console.error('❌ Error BD Libros:', err.message);
    else console.log('✅ Conectado a BD Libros');
});

// Crear tabla
db.run(`
    CREATE TABLE IF NOT EXISTS libros (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        autor TEXT NOT NULL,
        editorial TEXT,
        anio INTEGER,
        disponible INTEGER DEFAULT 1
    )
`);

// Endpoints
app.get('/libros', (req, res) => {
    db.all('SELECT * FROM libros', [], (err, filas) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(filas);
    });
});

app.get('/libros/disponibles', (req, res) => {
    db.all('SELECT * FROM libros WHERE disponible = 1', [], (err, filas) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(filas);
    });
});

app.get('/libros/:id', (req, res) => {
    db.get('SELECT * FROM libros WHERE id = ?', [req.params.id], (err, fila) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!fila) return res.status(404).json({ error: 'Libro no encontrado' });
        res.json(fila);
    });
});

app.post('/libros', (req, res) => {
    const { titulo, autor, editorial, anio } = req.body;
    if (!titulo || !autor) return res.status(400).json({ error: 'Título y autor son obligatorios' });
    
    db.run('INSERT INTO libros (titulo, autor, editorial, anio) VALUES (?, ?, ?, ?)',
        [titulo, autor, editorial, anio], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, titulo, autor, editorial, anio, disponible: 1 });
        });
});

app.put('/libros/:id/disponibilidad', (req, res) => {
    const { id } = req.params;
    const { disponible } = req.body;
    db.run('UPDATE libros SET disponible = ? WHERE id = ?', [disponible, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Libro no encontrado' });
        res.json({ mensaje: 'Disponibilidad actualizada' });
    });
});

// Iniciar servidor
const PUERTO = 3002;
app.listen(PUERTO, () => {
    console.log(`🚀 Microservicio Libros corriendo en http://localhost:${PUERTO}`);
});