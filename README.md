# Sistema de Renta de Vehículos

Proyecto Final de **Programación Orientada a Objetos en Java**. Expone una API REST en Spring Boot con persistencia en SQLite (JDBC puro) y un frontend en Angular.

## Estructura del proyecto

```text
renta-vehiculos/
├── backend/                  # API REST en Java 17 + Spring Boot + SQLite JDBC
│   ├── pom.xml
│   ├── renta_vehiculos.db    # Base de datos SQLite generada
│   └── src/main/java/com/renta/
│       ├── RentaApplication.java
│       ├── interfaces/IRepositorio.java
│       ├── model/{Vehiculo, Automovil, Motocicleta}.java
│       ├── repository/VehiculoRepository.java
│       └── controller/{VehiculoController, GlobalExceptionHandler}.java
└── frontend/                 # Aplicación web en Angular (consumo via HttpClient)
```

## Cómo ejecutar el Backend

Requisitos: **JDK 17** (no requiere Maven instalado, incluye Maven Wrapper).

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

La API queda disponible en `http://localhost:8080/api/vehiculos`.

## Endpoints principales

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/vehiculos` | Lista todos los vehículos |
| `GET` | `/api/vehiculos/disponibles` | Lista solo los vehículos disponibles |
| `GET` | `/api/vehiculos/{id}` | Obtiene un vehículo por ID |
| `POST` | `/api/vehiculos` | Crea un vehículo (`tipo`: `AUTOMOVIL` o `MOTOCICLETA`) |
| `PUT` | `/api/vehiculos/{id}` | Actualiza un vehículo existente |
| `DELETE` | `/api/vehiculos/{id}` | Elimina un vehículo por ID |
| `GET` | `/api/vehiculos/{id}/cotizar?dias=N&descuento=D` | Calcula el costo de renta (polimorfismo y sobrecarga) |

## Pruebas automatizadas

```powershell
cd backend
.\mvnw.cmd test
```
