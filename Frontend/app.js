// ======================================================
// FRONTEND COMPLETO: Cliente Web — Sistema de Biblioteca
// Autor: [grupo App_0 Luis Congo,Juan Minaya,Ricardo Alvarez]
// Descripción: Conecta con los 3 Microservicios mediante APIs REST
// Incluye: CRUD completo + Devoluciones + Historial Completo
// ======================================================

// 🌐 Direcciones de cada Microservicio
const API_USUARIOS = 'http://localhost:3001/usuarios';
const API_LIBROS = 'http://localhost:3002/libros';
const API_PRESTAMOS = 'http://localhost:3003/prestamos';

// ======================================
// 📌 FUNCIONES: CARGAR DATOS
// ======================================

// Cargar lista de usuarios
async function cargarUsuarios() {
    try {
        const respuesta = await fetch(API_USUARIOS);
        const usuarios = await respuesta.json();
        const lista = document.getElementById('lista-usuarios');
        
        if (usuarios.length === 0) {
            lista.innerHTML = '<p class="mensaje">No hay usuarios registrados aún.</p>';
            return;
        }
        
        lista.innerHTML = usuarios.map(u => `
            <div class="item">
                <strong>ID:</strong> ${u.id} — 
                <strong>${u.nombre}</strong><br>
                📧 ${u.correo} 📞 ${u.telefono || 'No registrado'}
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('lista-usuarios').innerHTML = 
            '<p class="error">❌ Error al conectar con el servicio de Usuarios</p>';
    }
}

// Cargar libros disponibles
async function cargarLibros() {
    try {
        const respuesta = await fetch(`${API_LIBROS}/disponibles`);
        const libros = await respuesta.json();
        const lista = document.getElementById('lista-libros');
        
        if (libros.length === 0) {
            lista.innerHTML = '<p class="mensaje">No hay libros disponibles actualmente.</p>';
            return;
        }
        
        lista.innerHTML = libros.map(l => `
            <div class="item">
                <strong>ID:</strong> ${l.id} — 
                <strong>${l.titulo}</strong><br>
                ✍️ ${l.autor} | ${l.editorial || 'Sin editorial'} — ${l.anio || 'S/f'}
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('lista-libros').innerHTML = 
            '<p class="error">❌ Error al conectar con el servicio de Libros</p>';
    }
}

// Cargar historial de préstamos básico
async function cargarPrestamos() {
    try {
        const respuesta = await fetch(API_PRESTAMOS);
        const prestamos = await respuesta.json();
        const lista = document.getElementById('lista-prestamos');
        
        if (prestamos.length === 0) {
            lista.innerHTML = '<p class="mensaje">No hay préstamos registrados aún.</p>';
            return;
        }
        
        lista.innerHTML = prestamos.map(p => `
            <div class="item">
                <strong>Préstamo #${p.id}</strong><br>
                👤 Usuario ID: ${p.usuario_id} | 📖 Libro ID: ${p.libro_id}<br>
                📅 Fecha: ${p.fecha_prestamo}
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('lista-prestamos').innerHTML = 
            '<p class="error">❌ Error al conectar con el servicio de Préstamos</p>';
    }
}

// Cargar historial completo con fechas de devolución
async function cargarHistorialCompleto() {
    try {
        const respuesta = await fetch(`${API_PRESTAMOS}/historial-completo`);
        const historial = await respuesta.json();
        const lista = document.getElementById('lista-historial');
        
        if (historial.length === 0) {
            lista.innerHTML = '<p class="mensaje">No hay registros en el historial.</p>';
            return;
        }
        
        lista.innerHTML = historial.map(h => `
            <div class="item">
                <strong>📌 Préstamo #${h.id}</strong><br>
                👤 Usuario ID: ${h.usuario_id} | 📖 Libro ID: ${h.libro_id}<br>
                📅 Préstamo: ${h.fecha_prestamo} | 
                ${h.fecha_devolucion 
                    ? '<span class="exito">✅ Devolución: ' + h.fecha_devolucion + '</span>' 
                    : '<span style="color:#e67700">⏳ En préstamo</span>'}
            </div>
        `).join('');
    } catch (error) {
        document.getElementById('lista-historial').innerHTML = 
            '<p class="error">❌ Error al cargar el historial</p>';
    }
}

// ======================================
// 📌 FUNCIONES: REGISTRAR DATOS
// ======================================

// Registrar usuario
document.getElementById('form-usuario').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const nuevoUsuario = {
        nombre: document.getElementById('nombre-usuario').value,
        correo: document.getElementById('correo-usuario').value,
        telefono: document.getElementById('telefono-usuario').value
    };
    
    try {
        const respuesta = await fetch(API_USUARIOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoUsuario)
        });
        
        const resultado = await respuesta.json();
        
        if (respuesta.ok) {
            alert('✅ Usuario registrado con éxito (ID: ' + resultado.id + ')');
            this.reset();
            cargarUsuarios();
        } else {
            alert('⚠️ ' + resultado.error);
        }
    } catch (error) {
        alert('❌ Error de conexión con el servidor');
    }
});

// Registrar libro
document.getElementById('form-libro').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const nuevoLibro = {
        titulo: document.getElementById('titulo-libro').value,
        autor: document.getElementById('autor-libro').value,
        editorial: document.getElementById('editorial-libro').value,
        anio: document.getElementById('anio-libro').value
    };
    
    try {
        const respuesta = await fetch(API_LIBROS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoLibro)
        });
        
        const resultado = await respuesta.json();
        
        if (respuesta.ok) {
            alert('✅ Libro registrado con éxito (ID: ' + resultado.id + ')');
            this.reset();
            cargarLibros();
        } else {
            alert('⚠️ ' + resultado.error);
        }
    } catch (error) {
        alert('❌ Error de conexión con el servidor');
    }
});

// Registrar préstamo
document.getElementById('form-prestamo').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const nuevoPrestamo = {
        usuario_id: parseInt(document.getElementById('usuario-id-prestamo').value),
        libro_id: parseInt(document.getElementById('libro-id-prestamo').value)
    };
    
    try {
        const respuesta = await fetch(API_PRESTAMOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoPrestamo)
        });
        
        const resultado = await respuesta.json();
        
        if (respuesta.ok) {
            alert('✅ ' + resultado.mensaje + '\nID del préstamo: ' + resultado.prestamo.id);
            this.reset();
            cargarPrestamos();
            cargarHistorialCompleto();
            cargarLibros();
        } else {
            alert('⚠️ ' + resultado.error);
        }
    } catch (error) {
        alert('❌ Error de conexión con el servidor');
    }
});

// Registrar devolución completa
document.getElementById('form-devolucion').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const prestamoId = document.getElementById('prestamo-id-devolucion').value;
    
    try {
        // 1️⃣ Registrar fecha de devolución en el historial
        const respuestaHistorial = await fetch(`${API_PRESTAMOS}/${prestamoId}/devolucion`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        
        const resultadoHistorial = await respuestaHistorial.json();
        
        if (!respuestaHistorial.ok) {
            alert('⚠️ ' + resultadoHistorial.error);
            return;
        }

        // 2️⃣ Preguntar el ID del libro para marcarlo como disponible
        const libroId = prompt('✅ Devolución registrada en el historial.\n📖 Escribe el ID del libro para marcarlo como disponible:');
        
        if (libroId && libroId.trim() !== '') {
            await fetch(`${API_LIBROS}/${libroId}/disponibilidad`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ disponible: 1 })
            });
        }
        
        alert('✅ Devolución completada con éxito');
        this.reset();
        cargarHistorialCompleto();
        cargarLibros();
        
    } catch (error) {
        alert('❌ Error al procesar la devolución');
    }
});

// ======================================
// 📌 CARGAR TODO AL INICIAR LA PÁGINA
// ======================================
cargarUsuarios();
cargarLibros();
cargarPrestamos();
cargarHistorialCompleto();