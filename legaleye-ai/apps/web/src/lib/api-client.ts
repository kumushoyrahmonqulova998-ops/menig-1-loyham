const apiClient = {
  post: async (url: string, data: FormData, options?: { headers?: Record<string, string>; onUploadProgress?: (event: ProgressEvent) => void; }) => {
    const response = await fetch(url, {
      method: 'POST',
      body: data,
      headers: options?.headers,
    })

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}))
      throw { response: { data: payload } }
    }

    return { data: await response.json().catch(() => ({})) }
  },
}

export { apiClient }
