import { extractErrorMessage } from "../error-parser";

describe("extractErrorMessage", () => {
  it("retorna a string diretamente quando o erro é uma string", () => {
    expect(extractErrorMessage("Falha na rede")).toBe("Falha na rede");
  });

  it("retorna a mensagem de um Error instanciado", () => {
    expect(extractErrorMessage(new Error("CPF inválido"))).toBe("CPF inválido");
  });

  it("traduz falha de rede (Failed to fetch) para mensagem de conexão", () => {
    expect(extractErrorMessage(new TypeError("Failed to fetch"))).toBe(
      "Não foi possível conectar ao servidor. Verifique sua conexão com a internet.",
    );
  });

  it("oculta erro técnico bruto de JSON ou TypeError com mensagem amigável", () => {
    expect(extractErrorMessage(new SyntaxError("Unexpected token '<' is not valid JSON"))).toBe(
      "Os dados enviados ficaram incompletos. Atualize a página e tente novamente.",
    );
    expect(extractErrorMessage(new Error("TypeError: Cannot read properties of undefined"))).toBe(
      "Não conseguimos processar esta ação no momento. Nossa equipe foi notificada.",
    );
  });

  it("extrai a mensagem do objeto quando difere do código", () => {
    expect(extractErrorMessage({ code: "NOT_FOUND", message: "Atleta não encontrado" })).toBe(
      "Atleta não encontrado",
    );
    expect(extractErrorMessage({ data: { message: "Clube não localizado" } })).toBe(
      "Clube não localizado",
    );
  });

  it("monta mensagem a partir de details.fieldErrors", () => {
    expect(
      extractErrorMessage({
        code: "VALIDATION_ERROR",
        details: { fieldErrors: { cpf: ["Informe um CPF válido com 11 dígitos"] } },
      }),
    ).toBe("cpf: Informe um CPF válido com 11 dígitos");
  });

  it("traduz códigos conhecidos em code ou error", () => {
    expect(extractErrorMessage({ code: "CONFLICT" })).toBe(
      "Este e-mail ou CPF já está cadastrado no sistema.",
    );
    expect(extractErrorMessage({ code: "FORBIDDEN" })).toBe(
      "Ação não permitida para o seu perfil de acesso.",
    );
    expect(extractErrorMessage({ code: "INTERNAL_ERROR" })).toBe(
      "Não conseguimos processar esta ação no momento. Nossa equipe foi notificada.",
    );
    expect(extractErrorMessage({ error: "RATE_LIMITED" })).toBe(
      "Muitas tentativas seguidas. Aguarde 1 minuto antes de tentar novamente.",
    );
  });

  it("retorna o fallback padrão para erros desconhecidos", () => {
    expect(extractErrorMessage(null)).toBe("Ocorreu um erro inesperado. Tente novamente.");
    expect(extractErrorMessage({ code: "CODIGO_DESCONHECIDO" }, "Fallback customizado")).toBe(
      "Fallback customizado",
    );
  });
});
