package com.renta.model;

/**
 * Automóvil: hereda de Vehiculo y sobreescribe la regla de cobro (Herencia + Polimorfismo).
 */
public class Automovil extends Vehiculo {

    public static final String TIPO = "AUTOMOVIL";
    public static final int PUERTAS_MINIMAS = 2;
    public static final int PUERTAS_MAXIMAS = 5;
    public static final double CARGO_AIRE_POR_DIA = 150.0;
    public static final int DIAS_RENTA_SEMANAL = 7;
    public static final double FACTOR_DESCUENTO_SEMANAL = 0.90;

    private int numPuertas;
    private boolean tieneAireAcondicionado;

    public Automovil() {
        super();
    }

    public Automovil(int id, String marca, String modelo, int anio, double tarifaDiaria,
                     boolean disponible, int numPuertas, boolean tieneAireAcondicionado) {
        super(id, marca, modelo, anio, tarifaDiaria, disponible);
        setNumPuertas(numPuertas);
        this.tieneAireAcondicionado = tieneAireAcondicionado;
    }

    @Override
    public double calcularCostoRenta(int dias) {
        if (dias <= 0) {
            throw new IllegalArgumentException("Los días de renta deben ser mayores a 0.");
        }
        double total = getTarifaDiaria() * dias;
        if (tieneAireAcondicionado) {
            total += CARGO_AIRE_POR_DIA * dias; // Cargo extra por A/C
        }
        if (dias >= DIAS_RENTA_SEMANAL) {
            total *= FACTOR_DESCUENTO_SEMANAL; // 10% descuento por renta semanal
        }
        return total;
    }

    @Override
    protected void validarAtributosEspecificos() {
        setNumPuertas(numPuertas);
    }

    public int getNumPuertas() {
        return numPuertas;
    }

    public void setNumPuertas(int numPuertas) {
        if (numPuertas < PUERTAS_MINIMAS || numPuertas > PUERTAS_MAXIMAS) {
            throw new IllegalArgumentException("Un automóvil debe tener entre 2 y 5 puertas.");
        }
        this.numPuertas = numPuertas;
    }

    public boolean isTieneAireAcondicionado() {
        return tieneAireAcondicionado;
    }

    public void setTieneAireAcondicionado(boolean tieneAireAcondicionado) {
        this.tieneAireAcondicionado = tieneAireAcondicionado;
    }
}
