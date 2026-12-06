package com.renta.interfaces;

import java.util.List;

/**
 * Contrato genérico de persistencia (Abstracción).
 *
 * @param <T> tipo de entidad administrada
 */
public interface IRepositorio<T> {

    T crear(T entidad);

    List<T> obtenerTodos();

    T obtenerPorId(int id);

    boolean actualizar(int id, T entidad);

    boolean eliminar(int id);
}
