export type Mensagem = {
  id: string;
  remetente: 'PACIENTE' | 'DENTISTA' | string;
  texto: string;
  enviadaEm: string;
  profissionalId?: string | null;
  nomeProfissional?: string | null;
};

export type ContatoChat = {
  profissionalId: string;
  nome: string;
  nomeExibicao: string;
  especialidade: string;
};
