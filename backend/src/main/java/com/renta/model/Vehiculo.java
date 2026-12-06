package com.renta.model;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

/**
 * Clase base abstracta de la jerarquía de vehículos (Abstracción + Encapsulamiento).
 * Jackson usa el campo "tipo" del JSON para instanciar la subclase concreta.
 */
@JsonTypeInfo(
        use = JsonTypeInfo.Id.NAME,
        include = JsonTypeInfo.As.PROPERTY,
        property = "tipo"
)
@JsonSubTypes({
        @JsonSubTypes.Type(value = Automovil.class, name = Automovil.TIPO),
        @JsonSubTypes.Type(value = Motocicleta.class, name = Motocicleta.TIPO)
})
public abstract class Vehiculo {

    public static final int ANIO_MINIMO = 1980;
    public static final int ANIO_MAXIMO = 2027;
    public static final double DESCUENTO_MINIMO = 0.0;
    public static final double DESCUENTO_MAXIMO = 50.0;
    private static final double CIEN_POR_CIENTO = 100.0;

    private int id;
    private String marca;
    private String modelo;
    private int anio;
    private double tarifaDiaria;
    private boolean disponible;
    private boolean danado;
    private String notasDano;

    // ---------- Constructores sobrecargados ----------

    protected Vehiculo() {
        this.disponible = true;
    }

    protected Vehiculo(String marca, String modelo, int anio, double tarifaDiaria, boolean disponible) {
        setMarca(marca);
        setModelo(modelo);
        setAnio(anio);
        setTarifaDiaria(tarifaDiaria);
        this.disponible = disponible;
    }

    protected Vehiculo(int id, String marca, String modelo, int anio, double tarifaDiaria, boolean disponible) {
        this(marca, modelo, anio, tarifaDiaria, disponible);
        this.id = id;
    }

    // ---------- Polimorfismo ----------

    /** Método abstracto: cada subclase define su propia regla de cobro (sobreescritura). */
    public abstract double calcularCostoRenta(int dias);

    /** Sobrecarga de método (polimorfismo estático): costo con porcentaje de descuento. */
    public double calcularCostoRenta(int dias, double porcentajeDescuento) {
        if (porcentajeDescuento < DESCUENTO_MINIMO || porcentajeDescuento > DESCUENTO_MAXIMO) {
            throw new IllegalArgumentException("El descuento debe estar entre 0% y 50%.");
        }
        double costoBase = calcularCostoRenta(dias);
        return costoBase - (costoBase * (porcentajeDescuento / CIEN_POR_CIENTO));
    }

    /**
     * Valida el estado completo del objeto antes de persistirlo (Template Method).
     * Necesario porque Jackson usa el constructor vacío y puede omitir campos del JSON.
     */
    public final void validar() {
        setMarca(marca);
        setModelo(modelo);
        setAnio(anio);
        setTarifaDiaria(tarifaDiaria);
        validarAtributosEspecificos();
    }

    /** Cada subclase valida sus atributos propios. */
    protected abstract void validarAtributosEspecificos();

    // ---------- Getters y Setters con validaciones (Encapsulamiento) ----------

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        if (marca == null || marca.trim().isEmpty()) {
            throw new IllegalArgumentException("La marca no puede estar vacía.");
        }
        this.marca = marca.trim();
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        if (modelo == null || modelo.trim().isEmpty()) {
            throw new IllegalArgumentException("El modelo no puede estar vacío.");
        }
        this.modelo = modelo.trim();
    }

    public int getAnio() {
        return anio;
    }

    public void setAnio(int anio) {
        if (anio < ANIO_MINIMO || anio > ANIO_MAXIMO) {
            throw new IllegalArgumentException("El año debe estar entre 1980 y 2027.");
        }
        this.anio = anio;
    }

    public double getTarifaDiaria() {
        return tarifaDiaria;
    }

    public void setTarifaDiaria(double tarifaDiaria) {
        if (tarifaDiaria <= 0) {
            throw new IllegalArgumentException("La tarifa diaria debe ser mayor a 0.");
        }
        this.tarifaDiaria = tarifaDiaria;
    }

    public boolean isDisponible() {
        return disponible;
    }

    public void setDisponible(boolean disponible) {
        this.disponible = disponible;
    }

    public boolean isDanado() {
        return danado;
    }

    public void setDanado(boolean danado) {
        this.danado = danado;
    }

    public String getNotasDano() {
        return notasDano;
    }

    public void setNotasDano(String notasDano) {
        this.notasDano = (notasDano == null || notasDano.trim().isEmpty()) ? null : notasDano.trim();
    }
}
