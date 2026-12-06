package com.renta.model;

/**
 * Motocicleta: hereda de Vehiculo y sobreescribe la regla de cobro (Herencia + Polimorfismo).
 */
public class Motocicleta extends Vehiculo {

    public static final String TIPO = "MOTOCICLETA";
    public static final int CILINDRADA_MINIMA = 50;
    public static final int CILINDRADA_MAXIMA = 2500;
    public static final int CILINDRADA_ALTA = 500;
    public static final double FACTOR_SEGURO_ALTA_CILINDRADA = 1.15;
    public static final double TARIFA_CASCO = 80.0;

    private int cilindrada;
    private boolean incluyeCasco;

    public Motocicleta() {
        super();
    }

    public Motocicleta(int id, String marca, String modelo, int anio, double tarifaDiaria,
                       boolean disponible, int cilindrada, boolean incluyeCasco) {
        super(id, marca, modelo, anio, tarifaDiaria, disponible);
        setCilindrada(cilindrada);
        this.incluyeCasco = incluyeCasco;
    }

    @Override
    public double calcularCostoRenta(int dias) {
        if (dias <= 0) {
            throw new IllegalArgumentException("Los días de renta deben ser mayores a 0.");
        }
        double total = getTarifaDiaria() * dias;
        if (cilindrada >= CILINDRADA_ALTA) {
            total *= FACTOR_SEGURO_ALTA_CILINDRADA; // Seguro extra por alta cilindrada
        }
        if (incluyeCasco) {
            total += TARIFA_CASCO; // Tarifa fija por casco
        }
        return total;
    }

    @Override
    protected void validarAtributosEspecificos() {
        setCilindrada(cilindrada);
    }

    public int getCilindrada() {
        return cilindrada;
    }

    public void setCilindrada(int cilindrada) {
        if (cilindrada < CILINDRADA_MINIMA || cilindrada > CILINDRADA_MAXIMA) {
            throw new IllegalArgumentException("La cilindrada debe estar entre 50cc y 2500cc.");
        }
        this.cilindrada = cilindrada;
    }

    public boolean isIncluyeCasco() {
        return incluyeCasco;
    }

    public void setIncluyeCasco(boolean incluyeCasco) {
        this.incluyeCasco = incluyeCasco;
    }
}
