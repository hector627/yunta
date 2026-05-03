export const runtime = {
	get(obj, path) {
		if (obj === null || Object.values(obj).length === 0) {
			return undefined;
		}
		if (!path) {
			return undefined;
		}

		// Convertir path en partes
		const parts = path.split(".");

		let current = obj;

		for (let i = 0; i < parts.length; i++) {
			const key = parts[i];

			// Evitar guardar valores no validos
			if (current === null) {
				return undefined;
			}

			current = current[key];
		}

		return current;
	},
	escape(value) {
		// null | undefined -> ""
		if (value === null) {
			return "";
		}

		// Convertir a string
		const str = String(value);

		// Escapar caracteres
		return str
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&apos;");
	}
};
