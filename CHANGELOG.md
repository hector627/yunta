# Changelog

## [0.2.0](https://github.com/hector627/yunta/compare/yunta-v0.1.0...yunta-v0.2.0) (2026-05-18)


### Features

* **cache:** implement Cache class with key-value storage and expiration handling ([9f0b927](https://github.com/hector627/yunta/commit/9f0b927f3da1a97e6510d0fdcd56e4e1f15ba324))
* **compile:** implement compile function with caching and internal function wrapping ([6766720](https://github.com/hector627/yunta/commit/6766720c28f4230afd6be15f1677b563cd856825))
* **compiler:** implement Compiler class with AST compilation and error handling ([9199c07](https://github.com/hector627/yunta/commit/9199c074cc42413982ce4a2d228dfa4f31cee9ad))
* **engine:** add file watching capabilities with debounce handling ([2a694ba](https://github.com/hector627/yunta/commit/2a694ba977adcd94ad921712b725e8040e6bdad8))
* **engine:** add options validation for engine configuration ([122a1c6](https://github.com/hector627/yunta/commit/122a1c608b0653da929d80958525020bee2fbf34))
* **engine:** enhance engine with cache management and dev mode support ([92f95c6](https://github.com/hector627/yunta/commit/92f95c6c9ae0f4ab3dfc490652d9a1163bf83637))
* **engine:** implement dependency tracking and cascade invalidation ([c8b2fbc](https://github.com/hector627/yunta/commit/c8b2fbc861afa8d9362c4ef3a87f8100428ec549))
* **engine:** implement engine with template rendering and error handling ([4381e7c](https://github.com/hector627/yunta/commit/4381e7ca062d12b6d5b8545093c6cfe982c380d8))
* **errors:** implement custom error classes for better error handling ([e0fc747](https://github.com/hector627/yunta/commit/e0fc747cd2fc3ce72e44b07f2bcf1bde606cf9d7))
* **express:** implement createExpressEngine for integration and view rendering ([52a25b7](https://github.com/hector627/yunta/commit/52a25b7ed375f6d6b60e1368078b5b1346166b4a))
* **include:** add support for include statements ([eedd9bc](https://github.com/hector627/yunta/commit/eedd9bc87fe28e9b72831516deb376fbb03c023d))
* **index:** expose core exports in Public API ([0b6c920](https://github.com/hector627/yunta/commit/0b6c920306a56c01784449511369e5b4b00cf070))
* **lexer:** implement Lexer class with tokenization and error handling ([d260c72](https://github.com/hector627/yunta/commit/d260c72103b03bbf94bf62429afdd96bc1108b7a))
* **loader:** implement createFsLoader function for file loading ([66b8bea](https://github.com/hector627/yunta/commit/66b8bea8cce04d059e066fe9e01136a641e42aa3))
* **parser:** implement parsing logic with error handling ([d94a4a4](https://github.com/hector627/yunta/commit/d94a4a4517bf72b91ac7957ac232a0862ae391e5))
* **render:** implement render function to compile input with runtime data ([4a792a1](https://github.com/hector627/yunta/commit/4a792a1cea4507a865665689beb5f327dd8c679c))
* **runtime:** implement get/escape methods for object props access & HTML escaping ([f079d28](https://github.com/hector627/yunta/commit/f079d2819d90455ba5c79d7c2d8cca373f1407c1))
