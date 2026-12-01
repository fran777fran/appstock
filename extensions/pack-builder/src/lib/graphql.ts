// ---------------------------------------------------------------------------
// Acceso directo a la Admin GraphQL API desde la extensión (SIN backend).
//
// El runtime de Shopify autentica automáticamente las llamadas al endpoint
// `shopify:admin/api/graphql.json` (sin segmento de versión en la ruta).
// Requiere `embedded_app_direct_api_access = true` en shopify.app.toml.
// ---------------------------------------------------------------------------

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

/** Endpoint del acceso directo a la Admin API. */
const ADMIN_GRAPHQL_ENDPOINT = 'shopify:admin/api/graphql.json';

/**
 * Ejecuta una query o mutación contra la Admin GraphQL API.
 * Lanza un Error legible si hay fallo de red o errores de GraphQL.
 */
export async function adminGraphQL<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(ADMIN_GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
  } catch (e) {
    throw new Error(
      'No se pudo contactar con la Admin API de Shopify. Revisa tu conexión. ' +
        (e instanceof Error ? e.message : ''),
    );
  }

  if (!res.ok) {
    throw new Error(`La Admin API respondió con un error (HTTP ${res.status}).`);
  }

  const json = (await res.json()) as GraphQLResponse<T>;

  if (json.errors && json.errors.length > 0) {
    throw new Error(json.errors.map((e) => e.message).join(' · '));
  }
  if (json.data == null) {
    throw new Error('La Admin API no devolvió datos.');
  }
  return json.data;
}
