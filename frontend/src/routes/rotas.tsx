import { Route, Routes } from 'react-router-dom';
import { EscolhaPerfilPage } from '../pages/comum/EscolhaPerfilPage';
import { AcessoDentistaPage } from '../pages/comum/AcessoDentistaPage';
import { EntrarPacientePage } from '../pages/comum/EntrarPacientePage';
import { CadastroPacientePage } from '../pages/comum/CadastroPacientePage';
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
          <RotaProtegida perfil="PACIENTE" titulo="Olá, paciente!">
            <p className="text-sm leading-relaxed text-tinta/75">
              Sessão autenticada. As telas de agendamento e histórico entram na Fase 3.
            </p>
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
