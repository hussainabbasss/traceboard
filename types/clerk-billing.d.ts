export {};

declare global {
  interface CustomJwtSessionClaims {
    billing?: {
      plan?: string;
      status?: string;
    };
  }
}
