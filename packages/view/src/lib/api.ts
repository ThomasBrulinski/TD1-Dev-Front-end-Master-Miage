export const API_BASE_URL = "/api"

/**
 * Erreur HTTP enrichie : le code statut est conservé pour que l'appelant
 * puisse distinguer un conflit (409) d'une ressource disparue (404) ou
 * d'une panne serveur, et afficher le bon message.
 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }

  get isConflict(): boolean {
    return this.status === 409
  }

  get isNotFound(): boolean {
    return this.status === 404
  }
}

export const apiFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = new Headers(options.headers)
  if (!headers.has("Content-Type") && typeof options.body === "string") {
    headers.set("Content-Type", "application/json")
  }
  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  })
  return response
}

type RequestOptions = Omit<RequestInit, "body"> & {
  /** Corps JSON, sérialisé automatiquement. */
  json?: unknown
  /** Message affiché si le serveur ne renvoie pas de détail exploitable. */
  fallbackMessage: string
}

/**
 * Appel API typé : sérialise le corps, lit le message d'erreur renvoyé par le
 * backend (`{ error: "..." }`) et lève une `ApiError` exploitable par l'UI.
 */
export async function apiRequest<T>(
  endpoint: string,
  { json, fallbackMessage, ...options }: RequestOptions
): Promise<T> {
  let response: Response
  try {
    response = await apiFetch(endpoint, {
      ...options,
      body: json === undefined ? undefined : JSON.stringify(json),
    })
  } catch {
    // Panne réseau / serveur arrêté : pas de statut HTTP exploitable.
    throw new ApiError(0, "Le serveur est injoignable. Vérifiez qu'il est démarré.")
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const detail =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error: unknown }).error)
        : null
    throw new ApiError(response.status, detail ?? fallbackMessage)
  }

  return payload as T
}
