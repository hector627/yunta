import { LexerError } from "./../errors/LexerError.js";

export class Lexer {
	constructor(input, filename = "anonymous") {
		this.input = input.replace(/(\r\n|\r)/g, "\n");
		this.filename = filename;
		this.base = 0;
		this.position = this.base;
		this.line = this.base;
		this.column = this.base;
		this.startPosition = this.base;
		this.startLine = this.base;
		this.startColumn = this.base;
		this.expressionStart = {};
		this.parenStart = {};
		this.tokens = [];
		this.status = "TEXT";
		this.hasLPAREN = false;
		this.keywords = {
			if: "IF",
			else: "ELSE",
			endif: "ENDIF",
			include: "INCLUDE"
		};
	}

	tokenize() {
		while (!this.isEOF()) {
			if (this.status === "TEXT") {
				this.scanText();
			}
			if (this.status === "DELIMITER") {
				this.scanDelimiter();
			}
			if (this.status === "NORM") {
				this.scanNorm();
			}
		}

		// Capturar el error al no cerrar }}
		if (this.status === "DELIMITER") {
			const { line, column } = this.expressionStart;
			this.error("Unclosed delimiter expression", line, column);
		}

		if (this.status === "NORM") {
			const { line, column } = this.expressionStart;
			this.error("Unterminated norm expression", line, column);
		}

		this.addToken("EOF", "");

		return this.tokens;
	}

	scanText() {
		let value = "";

		while (!this.isEOF()) {
			if (
				(this.peek() === "{" && this.peek(1) === "{") ||
				(this.peek() === "|" &&
					this.peek(1) === ">" &&
					this.isAlpha(this.peek(2)))
			) {
				break;
			}

			value += this.advance();
		}

		if (value.length > 0) {
			this.addToken("TEXT", value);

			this.assignStartingLocations();
		}

		if (this.peek() === "{" && this.peek(1) === "{") {
			this.expressionStart = { line: this.startLine, column: this.startColumn };

			// Saltar {{
			this.advance();
			this.advance();

			this.addToken("OPEN_DELIMITER");

			this.assignStartingLocations();

			this.status = "DELIMITER";
		}

		if (
			this.peek() === "|" &&
			this.peek(1) === ">" &&
			this.isAlpha(this.peek(2))
		) {
			this.expressionStart = { line: this.startLine, column: this.startColumn };

			this.status = "NORM";
		}
	}
	scanDelimiter() {
		this.skipWhitespace();

		if (this.peek() === "}" && this.peek(1) === "}") {
			// Saltar }}
			this.advance();
			this.advance();

			this.addToken("CLOSE_DELIMITER");

			this.assignStartingLocations();

			this.status = "TEXT";
			return;
		}

		const char = this.peek();

		// Detectar caracter
		if (char === "_" || this.isAlpha(char)) {
			this.scanIdentifier();
			return;
		}

		// Detectar .
		if (char === ".") {
			this.advance();

			this.addToken("DOT");

			this.assignStartingLocations();
			return;
		}

		if (char === null || char === "{") {
			return;
		}

		this.error(`Unkown character '${char}'`, this.startLine, this.startColumn);
	}
	scanNorm() {
		this.skipWhitespace();

		if (
			this.peek() === "|" &&
			this.peek(1) === ">" &&
			this.isAlpha(this.peek(2))
		) {
			this.scanKeyword();
			return;
		}

		const char = this.peek();

		if (this.isAlpha(char)) {
			this.scanIdentifier();
			return;
		}

		if (char === '"' || char === "'") {
			this.scanString();
			return;
		}

		if (char === "(") {
			this.hasLPAREN = true;

			// Guardar coords
			this.parenStart = { line: this.line, column: this.column };
			this.advance();

			this.addToken("LPAREN");

			this.assignStartingLocations();
			return;
		}

		if (char === ")") {
			this.advance();

			this.addToken("RPAREN");

			this.assignStartingLocations();

			this.status = "TEXT";
			return;
		}

		if (char === ".") {
			this.advance();

			this.addToken("DOT");

			this.assignStartingLocations();
			return;
		}

		this.error(`Unkown character '${char}'`, this.startLine, this.startColumn);
	}

	scanKeyword() {
		// Saltar |>
		this.advance();
		this.advance();

		let word = "";

		while (!this.isEOF()) {
			const char = this.peek();

			if (!this.isAlpha(char)) {
				break;
			}

			word += this.advance();
		}

		if (!this.keywords[word]) {
			this.error(
				`Unexpected keyword '${word}', try using lower case word`,
				this.startLine,
				this.startColumn + 2
			);
		}

		this.addToken(this.keywords[word], `|>${word}`);

		this.assignStartingLocations();

		if (word.startsWith("end") || word === "else") {
			this.status = "TEXT";
		}
	}
	scanIdentifier() {
		let value = "";

		while (!this.isEOF()) {
			const char = this.peek();

			if (char === "\n") {
				if (this.status === "DELIMITER") {
					this.error(
						`Line breaks aren't allowed inside '{{ }}'`,
						this.expressionStart.line,
						this.expressionStart.column
					);
				}

				this.error(
					`Line breaks aren't allowed inside '( )'`,
					this.parenStart.line,
					this.parenStart.column
				);
			}

			if (!this.isAlphaNumeric(char)) {
				break;
			}

			value += this.advance();
		}

		this.addToken("IDENTIFIER", value);

		this.assignStartingLocations();
	}
	scanString() {
		const quote = this.advance(); //Capturar comilla de apertura
		this.assignStartingLocations();

		let value = "";

		while (!this.isEOF()) {
			const char = this.peek();

			if (char === quote) {
				break;
			}

			if (char === "\\") {
				// Saltar \
				this.advance();

				if (this.isEOF()) {
					this.error(
						`Unterminated string`,
						this.startLine,
						this.startColumn - 1
					);
				}

				// Obtener la comilla
				const escaped = this.advance();

				value += escaped;
				continue; //Omitir la comilla del flujo
			}

			if (
				char === "\n" ||
				char === ")" ||
				(this.peek() === "}" && this.peek(1) === "}")
			) {
				this.error(`Unterminated string`, this.startLine, this.startColumn - 1);
			}

			value += this.advance();
		}

		this.addToken("STRING", value);

		// Saltar comilla
		this.advance();

		this.assignStartingLocations();

		// Soporte para: include "..."
		if (this.hasLPAREN) {
			this.hasLPAREN = false;

			// Saltar espacios finales
			this.skipWhitespace();
		}

		if (this.peek() !== ")") {
			this.status = "TEXT";
		}
	}

	skipWhitespace() {
		while (!this.isEOF()) {
			const char = this.peek();

			if (char !== " " && char !== "\n" && char !== "\t") {
				break;
			}

			this.advance();
			this.assignStartingLocations();
		}
	}

	error(message, line, column) {
		throw new LexerError(
			message,
			line + 1,
			column + 1,
			this.input,
			this.filename
		);
	}

	peek(offset = 0) {
		const index = this.position + offset;

		if (index >= this.input.length) {
			return null;
		}

		return this.input[index];
	}
	advance() {
		const char = this.input[this.position++];

		if (char === "\n") {
			this.line++;
			this.column = this.base;
		} else {
			this.column++;
		}

		return char;
	}
	assignStartingLocations() {
		this.startLine = this.line;
		this.startColumn = this.column;
		this.startPosition = this.position;
	}

	addToken(type, value = null) {
		const token = {
			type,
			value,
			range: [this.startPosition, this.position],
			loc: {
				start: { line: this.startLine, column: this.startColumn },
				end: { line: this.line, column: this.column }
			}
		};

		this.tokens.push(token);
	}

	isAlpha(char) {
		if (char === null) {
			return false;
		}

		return /[a-zA-Z]/.test(char);
	}
	isAlphaNumeric(char) {
		if (char === null) {
			return false;
		}

		return /[_a-zA-Z0-9]/.test(char);
	}
	isEOF() {
		return this.position >= this.input.length;
	}
}
