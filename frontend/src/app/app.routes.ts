import { Routes } from '@angular/router';
import { VehiculoFormComponent } from './pages/vehiculo-form/vehiculo-form.component';
import { VehiculoListComponent } from './pages/vehiculo-list/vehiculo-list.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'vehiculos' },
  { path: 'vehiculos', component: VehiculoListComponent },
  { path: 'vehiculos/nuevo', component: VehiculoFormComponent },
  { path: 'vehiculos/:id/editar', component: VehiculoFormComponent },
  { path: '**', redirectTo: 'vehiculos' },
];
