export interface User {
  id: number;
  email: string;
}

export interface Reserva {
  id: number;
  sala_id: number;
  responsavel: string;
  data_inicio: string;
  data_fim: string;
  descricao: string;
  cafe: boolean;
  quantidade_cafe?: number;
}

export interface Local {
  id: number;
  nome: string;
}

export interface Sala {
  id: number;
  nome: string;
  local_id: number;
}