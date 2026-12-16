/** Formato das respostas de POST /api/waitlist. */
export type WaitlistSuccess = {
  status: 'created' | 'already_registered';
  /** true: tem uma das vagas do teste. false: lista de espera geral. */
  hasSpot: boolean;
  message?: string;
};

export type WaitlistError = {
  code: 'INVALID_DATA' | 'RATE_LIMITED' | 'INTERNAL_ERROR';
  message: string;
  fields?: Record<string, string>;
};
