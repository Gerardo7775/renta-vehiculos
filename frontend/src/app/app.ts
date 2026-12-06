import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NotificacionService } from './services/notificacion.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly notificaciones = inject(NotificacionService);
  readonly notificacion = this.notificaciones.notificacion;

  cerrarNotificacion(): void {
    this.notificaciones.limpiar();
  }
}
