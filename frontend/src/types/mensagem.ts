export type Mensagem = {
  id: string;
  remetente: 'PACIENTE' | 'DENTISTA' | string;
  texto: string;
  enviadaEm: string;
};
