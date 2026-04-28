import fs from "node:fs";
import path from "node:path";
import { LoaderError } from "./../errors/LoaderError.js";

export function createFsLoader(options = {}) {
	const { baseDir, ext = ".my" } = options;

	// Validar ruta base
	if (typeof baseDir !== "string") {
		throw new LoaderError(`baseDir is required and must be a string`);
	}

	// Obtener carpeta raíz
	const root = path.resolve(baseDir);

	return function loader(name) {
		// Validar nombre
		if (typeof name !== "string") {
			throw new LoaderError(`Template name must be a string`);
		}

		if (name.includes(".") && !name.endsWith(ext)) {
			throw new LoaderError(
				`File extension doesn't match the indicated extension`,
				path.resolve(root, name)
			);
		}

		const fileName = name.endsWith(ext) ? name : name + ext;

		// Obtener ruta absoluta
		const fullPath = path.resolve(root, fileName);

		// Evitar salir de basedir
		if (!fullPath.startsWith(root)) {
			throw new LoaderError(`Invalid template path`);
		}

		try {
			return {
				input: fs.readFileSync(fullPath, "utf-8"),
				ext,
				path: path.resolve(root, fileName)
			};
		} catch (error) {
			return undefined; //<- Para que engine marque error
		}
	};
}
