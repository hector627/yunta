export class Cache {
	constructor() {
		this.store = new Map();
	}

	get(key) {
		const entry = this.store.get(key);

		// Si no existe en caché
		if (!entry) {
			return undefined;
		}

		const { value, expiresAt } = entry;

		// Si ttl ya expiró
		if (expiresAt !== null && Date.now() > expiresAt) {
			this.delete(key); //Limpieza automática
			return undefined;
		}

		return value;
	}

	set(key, value, options = {}) {
		const { ttl } = options;

		let expiresAt = null;

		if (typeof ttl === "number") {
			expiresAt = Date.now() + ttl;
		}

		this.store.set(key, {
			value,
			expiresAt
		});
	}

	delete(key) {
		this.store.delete(key);
	}
	clear() {
		this.store.clear();
	}
}
