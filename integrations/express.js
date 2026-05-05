import path from "node:path";
import { engine as createEngine } from "./../core/engine.js";
import { createFsLoader } from "../loader/createFsLoader.js";

export function createExpressEngine(options = {}) {
	let engine = null;

	return function (filePath, opts, callback) {
		try {
			if (!engine) {
				const viewsPath = opts.settings.views,
					ext = path.extname(filePath),
					{ loader, cache, ttl, dev, watch, watchDebounce } = options ?? {};

				engine = createEngine({
					loader: loader ?? createFsLoader({ baseDir: viewsPath, ext }),
					cache,
					ttl,
					dev: false,
					watch: false,
					watchDebounce: 50 // ms
				});

				if (loader && typeof loader !== "string") {
					throw new Error(`[express] 'loader' must be a string`);
				}
			}

			const { settings, cache, _locals, req, res, ...data } = opts;

			// 								Filtrar opciones
			// 								       v
			const html = engine.render(filePath, data);

			callback(null, html);
		} catch (err) {
			callback(err);
		}
	};
}
