const ENDPOINT = 'http://localhost:3000/graphql';

export type GraphQLResult<TData> = {
  data: TData | undefined;
  errors: string[];
};

type GraphQLResponseBody<TData> = {
  data?: TData | null;
  errors?: { message: string }[];
};

export async function request<TData>(
  query: string,
  variables: object = {},
  signal?: AbortSignal,
): Promise<GraphQLResult<TData>> {
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
      signal,
    });

    if (!response.ok) {
      return { data: undefined, errors: [`Request failed with status ${response.status}`] };
    }

    const body: GraphQLResponseBody<TData> = await response.json();

    return {
      data: body.data ?? undefined,
      errors: (body.errors ?? []).map((error) => error.message),
    };
  } catch (error) {
    if (signal?.aborted) throw error;

    const message = error instanceof Error ? error.message : 'Unknown error';
    return { data: undefined, errors: [`Network error: ${message}`] };
  }
}
