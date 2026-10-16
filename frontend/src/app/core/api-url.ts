import { environment } from '../../environments/environment';

/**
 * URL base do backend Spring Boot. Absoluta de propósito (não relativa):
 * assim funciona igual tanto no navegador quanto durante o SSR (o Node
 * não tem "origem" própria pra resolver um caminho relativo tipo "/api").
 * Valor real por ambiente em src/environments/ (trocado no build de
 * produção via fileReplacements no angular.json).
 */
export const API_URL = environment.apiUrl;
