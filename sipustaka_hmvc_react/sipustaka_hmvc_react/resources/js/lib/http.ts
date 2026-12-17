/**
 * Helper fetch() untuk modul AJAX (tanpa berpindah halaman).
 *
 * - Mengirim token CSRF dari cookie XSRF-TOKEN (header X-XSRF-TOKEN).
 * - Selalu meminta JSON, sehingga error validasi datang sebagai HTTP 422.
 * - Mendukung FormData (upload berkas); untuk PUT gunakan POST + `_method`.
 */
export class HttpError extends Error {
    status: number;
    errors: Record<string, string[]>;

    constructor(
        status: number,
        message: string,
        errors: Record<string, string[]> = {},
    ) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

export async function http<T = unknown>(
    url: string,
    options: { method?: string; body?: FormData | object } = {},
): Promise<T> {
    const { method = 'GET', body } = options;
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-XSRF-TOKEN': xsrfToken(),
    };

    let payload: BodyInit | undefined;

    if (body instanceof FormData) {
        payload = body; // browser mengisi Content-Type multipart + boundary
    } else if (body) {
        headers['Content-Type'] = 'application/json';
        payload = JSON.stringify(body);
    }

    const response = await fetch(url, {
        method,
        headers,
        body: payload,
        credentials: 'same-origin',
    });

    const data =
        response.status === 204
            ? null
            : await response.json().catch(() => null);

    if (!response.ok) {
        throw new HttpError(
            response.status,
            data?.message ?? 'Terjadi kesalahan pada server.',
            data?.errors ?? {},
        );
    }

    return data as T;
}
