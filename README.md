# 📚 Aplicación Web con Arquitectura de Microservicios

**Actividad #6 — Unidad 3: Arquitectura de Microservicios**
**Institución:** *UNIVERSIDAD TECNICA DE MANABI*
**Fecha:** 26 de noviembre de 2026
**Integrantes:** Luis Congo Arroyo, Juan Minaya Salvador,Ricardo Alvarez Castro
---

## 📋 Descripción del Proyecto

Aplicación web de gestión de biblioteca digital desarrollada con arquitectura de microservicios. El sistema permite administrar usuarios, libros y el registro de préstamos con devoluciones, aplicando principios de separación de responsabilidades y comunicación entre servicios mediante APIs REST.

---

## 🏗️ Arquitectura

El proyecto está dividido en **tres microservicios independientes**, cada uno con su propia base de datos:

| Microservicio | Puerto | Base de Datos | Función |
| :--- | :--- | :--- | :--- |
| 👤 **Usuarios** | 3001 | `usuarios.db` | Registro y consulta de usuarios |
| 📖 **Libros** | 3002 | `libros.db` | Catálogo y control de disponibilidad |
| 🔄 **Préstamos** | 3003 | `prestamos.db` | Registro de préstamos, validación cruzada y devoluciones |

---

## 📁 Estructura del Repositorio
