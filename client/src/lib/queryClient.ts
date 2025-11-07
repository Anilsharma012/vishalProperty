import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey }) => {
        const res = await fetch(queryKey[0] as string, {
          credentials: "include",
        });

        if (!res.ok) {
          if (res.status >= 500) {
            throw new Error(`${res.status}: ${res.statusText}`);
          }

          const text = await res.text();
          let message;
          try {
            const json = JSON.parse(text);
            message = json.message || json.error || text;
          } catch {
            message = text;
          }
          
          throw new Error(`${res.status}: ${message}`);
        }

        return res.json();
      },
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error) => {
        console.error("Mutation error:", error);
      },
    },
  },
});

type RequestOptions = {
  method: string;
  headers?: HeadersInit;
  body?: string;
  credentials: RequestCredentials;
};

export async function apiRequest(url: string, options: Partial<RequestOptions> = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  });

  if (!res.ok) {
    if (res.status >= 500) {
      throw new Error(`${res.status}: ${res.statusText}`);
    }

    const text = await res.text();
    let message;
    try {
      const json = JSON.parse(text);
      message = json.message || json.error || text;
    } catch {
      message = text;
    }
    
    throw new Error(`${res.status}: ${message}`);
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}
