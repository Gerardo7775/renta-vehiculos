import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  ModalidadPago,
  Oferta,
  Renta,
  SeveridadDano,
  SimulacionPlan,
  Usuario,
} from '../../models/operaciones.model';
import { Vehiculo } from '../../models/vehiculo.model';
import { NotificacionService } from '../../services/notificacion.service';
import { OperacionesService } from '../../services/operaciones.service';
import { VehiculoService } from '../../services/vehiculo.service';

@Component({
  selector: 'app-rentas',
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe, RouterLink],
  template: `
    <section class="ui-page">
      <header class="ui-header">
        <div>
          <h2>Rentas, Crédito e Historial</h2>
          <p class="ui-sub">
            Contrata rentas al contado o a crédito, aplica cupones y gestiona devoluciones o daños.
          </p>
        </div>
      </header>

      <!-- Panel de contratación y simulador de crédito -->
      <div class="ui-card panel-renta">
        <h3>Nueva renta</h3>

        @if (usuarios().length === 0) {
          <div class="aviso-inline">
            Primero registra al menos un cliente en
            <a routerLink="/usuarios">Usuarios</a>.
          </div>
        }

        <form [formGroup]="rentaForm" (ngSubmit)="contratar()" class="renta-grid">
          <label class="ui-field">
            <span>Cliente</span>
            <select formControlName="usuarioId">
              <option [ngValue]="0">-- Selecciona usuario --</option>
              @for (u of usuarios(); track u.id) {
                <option [ngValue]="u.id">
                  {{ u.nombre }} · Saldo:
                  {{ u.saldoCredito | currency: 'MXN' : 'symbol-narrow' : '1.0-0' }}
                  {{ u.sancionado ? '(SANCIONADO)' : '' }}
                </option>
              }
            </select>
          </label>

          <label class="ui-field">
            <span>Vehículo disponible</span>
            <select formControlName="vehiculoId" (change)="actualizarSimulacion()">
              <option [ngValue]="0">-- Selecciona vehículo --</option>
              @for (v of vehiculosDisponibles(); track v.id) {
                <option [ngValue]="v.id">
                  {{ v.marca }} {{ v.modelo }} ({{ v.tipo }}) ·
                  {{ v.tarifaDiaria | currency: 'MXN' : 'symbol-narrow' : '1.0-0' }}/día
                  {{ v.danado ? '⚠ Con daño previo' : '' }}
                </option>
              }
            </select>
          </label>

          <label class="ui-field">
            <span>Días de renta</span>
            <input
              type="number"
              formControlName="dias"
              min="1"
              max="90"
              (input)="actualizarSimulacion()"
            />
          </label>

          <label class="ui-field">
            <span>Oferta / cupón</span>
            <select formControlName="ofertaCodigo" (change)="actualizarSimulacion()">
              <option value="">Sin cupón</option>
              @for (o of ofertasActivas(); track o.id) {
                <option [value]="o.codigo">
                  {{ o.codigo }} (-{{ o.porcentajeDescuento }}%, mín. {{ o.diasMinimos }}d)
                </option>
              }
            </select>
          </label>

          <label class="ui-field">
            <span>Modalidad de pago</span>
            <select formControlName="modalidadPago" (change)="actualizarSimulacion()">
              <option value="CONTADO">Contado (descuenta de saldo)</option>
              <option value="CREDITO">Crédito financiado (10% anual)</option>
            </select>
          </label>

          @if (rentaForm.controls.modalidadPago.value === 'CREDITO') {
            <label class="ui-field">
              <span>Plazo en meses</span>
              <select formControlName="plazosMeses" (change)="actualizarSimulacion()">
                <option [ngValue]="3">3 meses</option>
                <option [ngValue]="6">6 meses</option>
                <option [ngValue]="12">12 meses</option>
              </select>
            </label>
          }

          <div class="acciones-form">
            <button
              type="button"
              class="ui-btn ui-btn-secondary"
              (click)="actualizarSimulacion(true)"
            >
              Simular plan
            </button>
            <button type="submit" class="ui-btn ui-btn-primary" [disabled]="contratando()">
              {{ contratando() ? 'Procesando…' : 'Confirmar renta' }}
            </button>
          </div>
        </form>

        @if (simulacion(); as sim) {
          <div class="resumen-sim tabular">
            <div>
              <span>Subtotal (con desc. {{ sim.descuentoAplicado }}%)</span>
              <strong>{{ sim.costoBase | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}</strong>
            </div>
            <div>
              <span>Interés financiamiento</span>
              <strong>{{ sim.interesAplicado | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}</strong>
            </div>
            <div>
              <span>Total a cubrir</span>
              <strong>{{ sim.totalConInteres | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}</strong>
            </div>
            <div>
              <span>
                {{
                  sim.modalidadPago === 'CREDITO'
                    ? 'Mensualidad (' + sim.plazosMeses + ' pagos)'
                    : 'Pago único contado'
                }}
              </span>
              <strong class="destacado">
                {{ sim.cuotaMensual | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}
              </strong>
            </div>
          </div>
        }
      </div>

      <!-- Historial y filtros -->
      <div class="historial-top">
        <h3>Historial de rentas</h3>
        <div class="filtros">
          <select [(ngModel)]="filtroUsuarioId" (change)="cargarRentas()" aria-label="Filtrar por cliente">
            <option [ngValue]="0">Todos los clientes</option>
            @for (u of usuarios(); track u.id) {
              <option [ngValue]="u.id">{{ u.nombre }}</option>
            }
          </select>
        </div>
      </div>

      @if (cargando()) {
        <div class="ui-empty">Cargando historial…</div>
      } @else if (rentas().length === 0) {
        <div class="ui-empty">
          <p>Aún no hay rentas registradas para este filtro.</p>
        </div>
      } @else {
        <div class="ui-grid">
          @for (r of rentas(); track r.id) {
            <article class="ui-card">
              <div class="fila-top">
                <span class="folio tabular">Renta #{{ r.id }} · Día {{ r.diaInicio }} → {{ r.diaFin }}</span>
                <span
                  class="ui-chip"
                  [class.ui-chip-info]="r.estado === 'ACTIVA'"
                  [class.ui-chip-ok]="r.estado === 'FINALIZADA'"
                  [class.ui-chip-danger]="r.estado === 'CON_DANOS'"
                >
                  {{ etiquetaEstado(r.estado) }}
                </span>
              </div>

              <h4 class="vehiculo-titulo">{{ r.vehiculoResumen }}</h4>
              <p class="cliente-sub">Cliente: <strong>{{ r.usuarioNombre }}</strong></p>

              <div class="detalles-pago tabular">
                <div>
                  <span>Pago ({{ r.modalidadPago }})</span>
                  <strong>{{ r.totalConInteres | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}</strong>
                </div>
                <div>
                  <span>
                    {{ r.modalidadPago === 'CREDITO' ? r.plazosMeses + ' meses de' : 'Días rentados' }}
                  </span>
                  <strong>
                    @if (r.modalidadPago === 'CREDITO') {
                      {{ r.cuotaMensual | currency: 'MXN' : 'symbol-narrow' : '1.2-2' }}
                    } @else {
                      {{ r.diasContratados }} día(s)
                    }
                  </strong>
                </div>
              </div>

              @if (r.ofertaCodigo) {
                <small class="cupon-tag">
                  Cupón aplicado: {{ r.ofertaCodigo }} (-{{ r.descuentoAplicado }}%)
                </small>
              }

              @if (r.estado === 'CON_DANOS') {
                <div class="dano-detalle tabular">
                  <strong>
                    Daño {{ r.severidadDano }} · Multa:
                    {{ r.montoSancion | currency: 'MXN' : 'symbol-narrow' }}
                  </strong>
                  <span>{{ r.reporteDanos }}</span>
                </div>
              } @else {
                <div class="acciones-renta">
                  <button
                    type="button"
                    class="ui-btn ui-btn-sm ui-btn-danger"
                    (click)="abrirModalDano(r)"
                  >
                    Reportar daños y sancionar
                  </button>
                </div>
              }
            </article>
          }
        </div>
      }
    </section>

    <!-- Modal para reportar daños y sancionar al usuario -->
    @if (rentaADanar(); as rDano) {
      <div class="ui-overlay" (click)="rentaADanar.set(null)">
        <div class="ui-modal" (click)="$event.stopPropagation()">
          <h3>Reportar daños · Renta #{{ rDano.id }}</h3>
          <p class="modal-info">
            {{ rDano.vehiculoResumen }} · Responsable: <strong>{{ rDano.usuarioNombre }}</strong>
          </p>

          <form [formGroup]="danoForm" (ngSubmit)="confirmarDano()" class="stack-modal">
            <label class="ui-field">
              <span>Descripción del daño</span>
              <textarea
                rows="2"
                formControlName="descripcion"
                placeholder="Ej. Golpe en defensa trasera / espejo roto"
              ></textarea>
            </label>

            <div class="dos-cols">
              <label class="ui-field">
                <span>Severidad</span>
                <select formControlName="severidad">
                  <option value="LEVE">Leve ($800)</option>
                  <option value="MODERADO">Moderado ($2,500)</option>
                  <option value="GRAVE">Grave ($6,000)</option>
                </select>
              </label>

              <label class="ui-field">
                <span>Multa personalizada ($) <em>opcional</em></span>
                <input type="number" formControlName="montoMulta" min="1" placeholder="Automática" />
              </label>
            </div>

            <label class="ui-field">
              <span>Estado en que queda el vehículo</span>
              <select formControlName="destinoVehiculo">
                <option value="TALLER">
                  Enviar a taller (No disponible hasta repararlo manualmente)
                </option>
                <option value="DISPONIBLE_CON_AVISO">
                  Dejar disponible con aviso visible de daño
                </option>
              </select>
            </label>

            <div class="pie-modal">
              <button type="button" class="ui-btn ui-btn-ghost" (click)="rentaADanar.set(null)">
                Cancelar
              </button>
              <button type="submit" class="ui-btn ui-btn-danger" [disabled]="guardandoDano()">
                {{ guardandoDano() ? 'Aplicando sanción…' : 'Confirmar daño y sancionar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: `
    .panel-renta h3,
    .historial-top h3 {
      margin: 0 0 0.5rem;
      font-size: 1.15rem;
    }
    .aviso-inline {
      padding: 0.6rem 0.8rem;
      background: var(--alerta-fondo);
      border: 1px solid var(--alerta-borde);
      border-radius: 0.55rem;
      color: var(--alerta-texto);
      font-size: 0.84rem;
    }
    .renta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 0.85rem;
      align-items: end;
    }
    .acciones-form {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .resumen-sim {
      margin-top: 0.6rem;
      padding: 0.85rem 1rem;
      border-radius: 0.75rem;
      background: var(--fondo);
      border: 1px solid var(--borde);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 0.75rem;
    }
    .resumen-sim span {
      display: block;
      font-size: 0.74rem;
      color: var(--texto-suave);
    }
    .resumen-sim strong {
      font-size: 1rem;
      color: var(--texto);
    }
    .resumen-sim strong.destacado {
      color: var(--primario-oscuro);
      font-size: 1.12rem;
    }
    .historial-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .filtros select {
      padding: 0.5rem 0.75rem;
      border-radius: 0.55rem;
      border: 1px solid var(--borde);
      background: var(--superficie);
      font-size: 0.86rem;
    }
    .fila-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .folio {
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--texto-suave);
    }
    .vehiculo-titulo {
      margin: 0.15rem 0 0;
      font-size: 1.05rem;
    }
    .cliente-sub {
      margin: 0;
      font-size: 0.84rem;
      color: var(--texto-suave);
    }
    .detalles-pago {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.6rem;
      padding: 0.6rem 0;
      border-top: 1px solid var(--borde);
      border-bottom: 1px solid var(--borde);
    }
    .detalles-pago span {
      display: block;
      font-size: 0.72rem;
      color: var(--texto-suave);
    }
    .cupon-tag {
      font-size: 0.78rem;
      color: var(--primario-oscuro);
      font-weight: 600;
    }
    .dano-detalle {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      padding: 0.55rem 0.7rem;
      border-radius: 0.55rem;
      background: var(--peligro-fondo);
      border: 1px solid var(--peligro-borde);
      color: var(--peligro-texto);
      font-size: 0.78rem;
    }
    .acciones-renta {
      margin-top: auto;
      padding-top: 0.4rem;
      display: flex;
      justify-content: flex-end;
    }
    .modal-info {
      margin: 0.25rem 0 0.85rem;
      font-size: 0.85rem;
      color: var(--texto-suave);
    }
    .stack-modal {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }
    .dos-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .pie-modal {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 0.35rem;
    }
  `,
})
export class RentasComponent implements OnInit {
  private readonly ops = inject(OperacionesService);
  private readonly vehiculosSrv = inject(VehiculoService);
  private readonly notif = inject(NotificacionService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly usuarios = signal<Usuario[]>([]);
  readonly vehiculosDisponibles = signal<Vehiculo[]>([]);
  readonly ofertasActivas = signal<Oferta[]>([]);
  readonly rentas = signal<Renta[]>([]);
  readonly simulacion = signal<SimulacionPlan | null>(null);

  readonly cargando = signal(false);
  readonly contratando = signal(false);
  readonly rentaADanar = signal<Renta | null>(null);
  readonly guardandoDano = signal(false);

  filtroUsuarioId = 0;

  readonly rentaForm = this.fb.group({
    usuarioId: [0, [Validators.required, Validators.min(1)]],
    vehiculoId: [0, [Validators.required, Validators.min(1)]],
    dias: [3, [Validators.required, Validators.min(1)]],
    ofertaCodigo: [''],
    modalidadPago: ['CONTADO' as ModalidadPago, [Validators.required]],
    plazosMeses: [3],
  });

  readonly danoForm = this.fb.group({
    descripcion: ['', [Validators.required]],
    severidad: ['LEVE' as SeveridadDano, [Validators.required]],
    montoMulta: [null as number | null],
    destinoVehiculo: ['TALLER'],
  });

  constructor() {
    effect(() => {
      if (this.ops.versionReloj() > 0) {
        this.cargarTodo();
      }
    });
  }

  ngOnInit(): void {
    const qVehiculo = Number(this.route.snapshot.queryParamMap.get('vehiculoId') || 0);
    const qUsuario = Number(this.route.snapshot.queryParamMap.get('usuarioId') || 0);
    if (qVehiculo > 0) {
      this.rentaForm.patchValue({ vehiculoId: qVehiculo });
    }
    if (qUsuario > 0) {
      this.filtroUsuarioId = qUsuario;
      this.rentaForm.patchValue({ usuarioId: qUsuario });
    }
    this.cargarTodo();
  }

  cargarTodo(): void {
    this.ops.listarUsuarios().subscribe({
      next: (u) => {
        this.usuarios.set(u);
        if (this.rentaForm.controls.usuarioId.value === 0 && u.length > 0 && u[0].id) {
          this.rentaForm.patchValue({ usuarioId: u[0].id });
        }
      },
      error: (e: Error) => this.notif.mostrarError(e.message),
    });

    this.vehiculosSrv.listarDisponibles().subscribe({
      next: (v) => {
        this.vehiculosDisponibles.set(v);
        const actual = Number(this.rentaForm.controls.vehiculoId.value || 0);
        const sigueDisp = v.some((item) => item.id === actual);
        if (!sigueDisp) {
          this.rentaForm.patchValue({ vehiculoId: v[0]?.id ?? 0 });
        }
        this.actualizarSimulacion();
      },
      error: (e: Error) => this.notif.mostrarError(e.message),
    });

    this.ops.listarOfertas().subscribe({
      next: (o) => this.ofertasActivas.set(o.filter((item) => item.activa)),
      error: () => {},
    });

    this.cargarRentas();
  }

  cargarRentas(): void {
    this.cargando.set(true);
    const uid = this.filtroUsuarioId > 0 ? this.filtroUsuarioId : undefined;
    this.ops.listarRentas(uid).subscribe({
      next: (lista) => {
        this.rentas.set(lista);
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.cargando.set(false);
        this.notif.mostrarError(err.message);
      },
    });
  }

  actualizarSimulacion(mostrarError = false): void {
    const raw = this.rentaForm.getRawValue();
    const vehiculoId = Number(raw.vehiculoId);
    const dias = Number(raw.dias);
    if (!vehiculoId || dias < 1) {
      this.simulacion.set(null);
      return;
    }
    this.ops
      .simularRenta(
        vehiculoId,
        dias,
        raw.ofertaCodigo || undefined,
        (raw.modalidadPago as ModalidadPago) || 'CONTADO',
        Number(raw.plazosMeses || 3)
      )
      .subscribe({
        next: (sim) => this.simulacion.set(sim),
        error: (err: Error) => {
          this.simulacion.set(null);
          if (mostrarError) {
            this.notif.mostrarError(err.message);
          }
        },
      });
  }

  contratar(): void {
    const raw = this.rentaForm.getRawValue();
    if (!raw.usuarioId || raw.usuarioId < 1) {
      this.notif.mostrarError('Selecciona un cliente para la renta.');
      return;
    }
    if (!raw.vehiculoId || raw.vehiculoId < 1) {
      this.notif.mostrarError('No hay un vehículo disponible seleccionado.');
      return;
    }
    this.contratando.set(true);
    this.ops
      .crearRenta({
        usuarioId: Number(raw.usuarioId),
        vehiculoId: Number(raw.vehiculoId),
        dias: Number(raw.dias),
        ofertaCodigo: raw.ofertaCodigo || undefined,
        modalidadPago: (raw.modalidadPago as ModalidadPago) || 'CONTADO',
        plazosMeses: Number(raw.plazosMeses || 3),
      })
      .subscribe({
        next: (creada) => {
          this.contratando.set(false);
          this.simulacion.set(null);
          this.notif.mostrarExito(
            `Renta #${creada.id} activa hasta el Día #${creada.diaFin}. El vehículo quedó reservado.`
          );
          this.cargarTodo();
        },
        error: (err: Error) => {
          this.contratando.set(false);
          this.notif.mostrarError(err.message);
        },
      });
  }

  etiquetaEstado(estado: Renta['estado']): string {
    if (estado === 'ACTIVA') return 'En curso';
    if (estado === 'FINALIZADA') return 'Finalizada';
    return 'Con daños';
  }

  abrirModalDano(r: Renta): void {
    this.danoForm.reset({
      descripcion: '',
      severidad: 'LEVE',
      montoMulta: null,
      destinoVehiculo: 'TALLER',
    });
    this.rentaADanar.set(r);
  }

  confirmarDano(): void {
    const r = this.rentaADanar();
    if (!r) return;
    if (this.danoForm.invalid) {
      this.danoForm.markAllAsTouched();
      return;
    }
    const raw = this.danoForm.getRawValue();
    this.guardandoDano.set(true);
    this.ops
      .reportarDanos(r.id, {
        descripcion: raw.descripcion ?? '',
        severidad: (raw.severidad as SeveridadDano) || 'LEVE',
        montoMulta: raw.montoMulta ? Number(raw.montoMulta) : null,
        enTaller: raw.destinoVehiculo === 'TALLER',
      })
      .subscribe({
        next: (actualizada) => {
          this.guardandoDano.set(false);
          this.rentaADanar.set(null);
          this.notif.mostrarExito(
            `Daño registrado y multa de $${actualizada.montoSancion} aplicada al cliente.`
          );
          this.cargarTodo();
        },
        error: (err: Error) => {
          this.guardandoDano.set(false);
          this.notif.mostrarError(err.message);
        },
      });
  }
}
