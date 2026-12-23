export type PerfilUsuario = 'PACIENTE' | 'DENTISTA';

export type UsuarioAutenticado = {
  id: string;
  email: string;
  perfil: PerfilUsuario;
};
