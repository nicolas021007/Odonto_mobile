import { Route, Routes } from 'react-router-dom';
import { EscolhaPerfilPage } from '../pages/comum/EscolhaPerfilPage';
import { AcessoDentistaPage } from '../pages/comum/AcessoDentistaPage';
import { EntrarPacientePage } from '../pages/comum/EntrarPacientePage';
import { CadastroPacientePage } from '../pages/comum/CadastroPacientePage';
import { AreaPacientePage } from '../pages/paciente/AreaPacientePage';
import { InicioPacientePage } from '../pages/paciente/InicioPacientePage';
import { AgendarPacientePage } from '../pages/paciente/AgendarPacientePage';
import { ChatPacientePage } from '../pages/paciente/ChatPacientePage';
import { PerfilPacientePage } from '../pages/paciente/PerfilPacientePage';
import { ClinicaCuidadosPage } from '../pages/paciente/ClinicaCuidadosPage';
import { CompletarCadastroPacientePage } from '../pages/paciente/CompletarCadastroPacientePage';
import { RotaProtegida } from './RotaProtegida';

export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<EscolhaPerfilPage />} />
      <Route path="/entrar-paciente" element={<EntrarPacientePage />} />
      <Route path="/entrar-dentista" element={<AcessoDentistaPage />} />
      <Route path="/cadastro-paciente" element={<CadastroPacientePage />} />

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
          <RotaProtegida perfil="DENTISTA" titulo="Painel da equipe">
            <p className="text-sm leading-relaxed text-tinta/75">
              Sessão autenticada. A agenda e a gestão de atendimentos entram na Fase 4.
            </p>
          </RotaProtegida>
        }
      />
      <Route path="*" element={<EscolhaPerfilPage />} />
    </Routes>
  );
}
