export interface Ponto {
  id: string;
  inicio: Date;
  fim?: Date;
  userId: string;
  localizacao?: string;
  foto?: string;
}

export interface User {
  codigo: string;
  nome?: string;
}

