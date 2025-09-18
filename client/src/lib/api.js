function base() {
	try {
		const port = location.port;
		if (port === '3000' || port === '4000') return '';
	} catch (_e) {}
	return 'http://localhost:4000';
}

export async function api(url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `${base()}${url}`;
    const res = await fetch(fullUrl, {
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		...options,
	});
	if (!res.ok) {
		let message = 'Request failed';
		try {
			const data = await res.json();
			message = data.message || message;
		} catch (_e) {}
		throw new Error(message);
	}
	try {
		return await res.json();
	} catch (_e) {
		return null;
	}
}


