/**
 * Identifica erros de rede/CORS do navegador (ex.: bloqueio Access-Control-Allow-Origin),
 * nos quais não há resposta HTTP (`response === undefined`).
 */
export const isNetworkOrCorsError = (error: unknown): boolean => {
  if (error === null || typeof error !== "object") {
    return false;
  }
  const maybeAxiosError = error as {
    response?: unknown;
    code?: string;
    message?: string;
    isAxiosError?: boolean;
  };
  if (maybeAxiosError.response !== undefined) {
    return false;
  }
  return (
    maybeAxiosError.code === "ERR_NETWORK" ||
    maybeAxiosError.isAxiosError === true ||
    maybeAxiosError.message === "Network Error"
  );
};

/**
 * Cria um Error preservando a causa original em `cause` de forma compatível com ES2020.
 */
export const createErrorWithCause = (message: string, cause: unknown): Error => {
  const err = new Error(message) as Error & { cause?: unknown };
  err.cause = cause;
  return err;
};
