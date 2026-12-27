import { Route, Routes } from 'react-router-dom';
import { EscolhaPerfilPage } from '../pages/comum/EscolhaPerfilPage';
import { AcessoDentistaPage } from '../pages/comum/AcessoDentistaPage';
import { EntrarPacientePage } from '../pages/comum/EntrarPacientePage';
import { CadastroPacientePage } from '../pages/comum/CadastroPacientePage';
import { CadastroDentistaPage } from '../pages/comum/CadastroDentistaPage';
import { AreaPacientePage } from '../pages/paciente/AreaPacientePage';
import { InicioPacientePage } from '../pages/paciente/InicioPacientePage';
import { AgendarPacientePage } from '../pages/paciente/AgendarPacientePage';
import { ChatPacientePage } from '../pages/paciente/ChatPacientePage';
import { PerfilPacientePage } from '../pages/paciente/PerfilPacientePage';
import { ClinicaCuidadosPage } from '../pages/paciente/ClinicaCuidadosPage';
import { CompletarCadastroPacientePage } from '../pages/paciente/CompletarCadastroPacientePage';
import { AreaDentistaPage } from '../pages/dentista/AreaDentistaPage';
import { ResumoDentistaPage } from '../pages/dentista/ResumoDentistaPage';
import { AgendaDentistaPage } from '../pages/dentista/AgendaDentistaPage';
import { PacientesDentistaPage } from '../pages/dentista/PacientesDentistaPage';
import { RelatoriosDentistaPage } from '../pages/dentista/RelatoriosDentistaPage';
import { PerfilDentistaPage } from '../pages/dentista/PerfilDentistaPage';
import { ChatDentistaPage } from '../pages/dentista/ChatDentistaPage';
import { RotaProtegida } from './RotaProtegida';

export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<EscolhaPerfilPage />} />
      <Route path="/entrar-paciente" element={<EntrarPacientePage />} />
      <Route path="/entrar-dentista" element={<AcessoDentistaPage />} />
      <Route path="/cadastro-paciente" element={<CadastroPacientePage />} />
      <Route path="/cadastro-dentista" element={<CadastroDentistaPage />} />

      <Route
        path="/paciente"
        element={
          <RotaProtegida perfil="PACIENTE">
            <AreaPacientePage />
          </RotaProtegida>
        }
      >
        <Route index element={<InicioPacientePage />} />
        <Route path="agendar" element={<AgendarPacientePage />} />
        <Route path="chat" element={<ChatPacientePage />} />
        <Route path="perfil" element={<PerfilPacientePage />} />
        <Route path="clinica" element={<ClinicaCuidadosPage />} />
      </Route>

      <Route
        path="/paciente/cadastro"
        element={
          <RotaProtegida perfil="PACIENTE">
            <CompletarCadastroPacientePage />
          </RotaProtegida>
        }
      />

      <Route
        path="/dentista"
        element={
          <RotaProtegida perfil="DENTISTA">
            <AreaDentistaPage />
          </RotaProtegida>
        }
      >
        <Route index element={<ResumoDentistaPage />} />
        <Route path="agenda" element={<AgendaDentistaPage />} />
        <Route path="pacientes" element={<PacientesDentistaPage />} />
        <Route path="chat/:pacienteId" element={<ChatDentistaPage />} />
        <Route path="relatorios" element={<RelatoriosDentistaPage />} />
        <Route path="perfil" element={<PerfilDentistaPage />} />
      </Route>
      <Route path="*" element={<EscolhaPerfilPage />} />
    </Routes>
  );
}
