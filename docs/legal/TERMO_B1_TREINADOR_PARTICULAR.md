# B.1 — Termo de Adesão — Treinador Particular

**Plataforma RKT | Versão 2.2 | Vigência: 31/12/2026 | Curitiba/PR**

## Preâmbulo

O presente Termo de Adesão ("Termo") é celebrado entre:

**CONTRATADA:** **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265**, doravante denominada simplesmente "Plataforma" ou "RKT";

e

**TREINADOR:** pessoa física identificada no momento do aceite digital, que exerce atividade de treinamento de forma autônoma e independente, sem vínculo institucional com clube ou academia, doravante denominada simplesmente "Treinador".

Ao concluir o fluxo de cadastro e clicar em "Li e aceito os termos", o Treinador declara ter lido, compreendido e concordado integralmente com as disposições deste Termo, que passa a ter força de contrato entre as partes nos termos da **MP nº 2.200-2/2001 (art. 10, § 2º)**, da **Lei nº 14.063/2020** e do **art. 107 do Código Civil**.

---

## Cláusula 1 — Objeto

1.1 O presente Termo regula o acesso do Treinador à Plataforma RKT para criação e registro de partidas, gestão dos **atletas adultos** que cadastrar e acompanhamento de **atletas menores exclusivamente quando vinculados pelo respectivo responsável legal**, além de acesso ao histórico e estatísticas das partidas realizadas.

1.2 O Treinador que vier a se vincular a um clube ou academia durante a vigência deste Termo deverá aceitar as condições específicas daquele vínculo. Durante o uso independente, aplicam-se as disposições deste instrumento.

## Cláusula 2 — Plano e Billing

2.1 O acesso à Plataforma pelo Treinador está condicionado à contratação de um dos planos disponíveis para o perfil de Treinador Particular — *Coach Start* ou *Coach Pro* — conforme condições e valores vigentes na Plataforma no momento do cadastro (processamento financeiro via **Asaas**). Novos cadastros contam com **degustação unificada de 3 (três) partidas ou 30 (trinta) dias** (o que ocorrer primeiro), durante a qual **não é permitida a exclusão de partidas** (`TRIAL_DELETE_FORBIDDEN`). Eventuais cortesias ou descontos administrativos seguem a **política de isenções em 2 camadas** (`ACCESS_GRANT` / `FEE_DISCOUNT`).

2.2 Cada plano inclui uma quota de atletas ativos. A inclusão de atletas além da quota contratada está sujeita ao pagamento de valor adicional por atleta, conforme tabela vigente na Plataforma.

2.3 O valor do plano, a periodicidade de cobrança (mensal ou anual) e os recursos incluídos são informados no momento da contratação, podendo ser reajustados anualmente com base na variação do IPCA, mediante aviso na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de 30 (trinta) dias. Caso não concorde com o reajuste, o Treinador poderá rescindir o plano **sem multa** antes da vigência do novo valor.

2.4 O Treinador declara ciência de que a contratação de plano anual observa as regras de cancelamento e multa proporcional da Cláusula 3.

## Cláusula 3 — Inadimplência, Suspensão e Rescisão

3.1 Em caso de não pagamento na data de vencimento, a Plataforma adotará as seguintes medidas, em ordem:
- a) **D+0 (vencimento):** alerta na Plataforma (e/ou por e-mail quando habilitado);
- b) **D+5:** entrada em modo consulta — o Treinador fica impedido de criar novas partidas ou realizar novos cadastros, podendo visualizar o histórico de partidas finalizadas. **Partidas já em andamento (`IN_PROGRESS`) não são congeladas**, permitindo sua conclusão técnica normal;
- c) **D+30:** rescisão automática de pleno direito, independentemente de notificação judicial ou extrajudicial.

3.2 O Treinador poderá reativar seu acesso entre D+30 e D+60, mediante pagamento integral do débito em aberto acrescido de **multa moratória de 2% (dois por cento)** sobre o valor inadimplido (art. 52, § 1º, do CDC).

3.3 Após D+60 sem regularização, a conta torna-se inativa e aplicam-se os prazos da Cláusula 7. Enquanto não houver anonimização/exclusão definitiva, o Treinador poderá solicitar reativação junto ao suporte (`suporte@omni-sistemas.com`), mediante regularização financeira ou contratação de novo plano vigente.

3.4 Em caso de cancelamento antecipado de plano anual por iniciativa imotivada do Treinador, será devida **multa rescisória de 10% (dez por cento)** sobre o valor das parcelas vincendas até o término do período contratado. **A multa não se aplica** em caso de falha comprovada do serviço imputável à Plataforma, reajuste (Cláusula 2.3), discordância de alteração unilateral substancial (Cláusula 12.3) ou mútuo acordo.

3.5 **Cancelamento *Self-Service*:** O Treinador pode solicitar o cancelamento da assinatura pessoal diretamente na tela de **Dados Pessoais** (opção exibida na interface para assinaturas com status `ACTIVE` ou `PAST_DUE`), encerrando imediatamente a assinatura e sua renovação automática no gateway de pagamento (`CANCELED`) e **preservando o histórico de partidas**, **ressalvada expressamente a Cláusula 3.4** quanto à multa rescisória de plano anual quando aplicável e sem hipótese de isenção.

3.6 A suspensão e a rescisão por inadimplência limitam o acesso às funcionalidades vinculadas ao plano do Treinador, **ressalvadas falhas de faturamento imputáveis à própria Plataforma**.

## Cláusula 4 — Acesso e Funcionalidades

4.1 O plano contratado confere ao Treinador as seguintes funcionalidades:
- a) criação de partidas e convite de atletas, adversários e anotadores;
- b) gestão de **atletas adultos** cadastrados e acompanhamento de atletas menores vinculados por seus responsáveis legais;
- c) acesso ao histórico completo e estatísticas das partidas com atletas vinculados;
- d) exportação de relatórios em PDF, conforme o plano contratado;
- e) gravação de notas de áudio táticas vinculadas às partidas (armazenadas no banco PostgreSQL/Neon, sem biometria e sujeitas à exclusão pontual `clearAudioNote`).

4.2 É expressamente vedado ao Treinador:
- a) **cadastrar ou coletar diretamente dados de atletas menores de 18 anos (bloqueio por design)**;
- b) acessar dados de atletas, treinadores ou partidas fora do escopo do seu plano e de seus vínculos ativos;
- c) exercer qualquer função administrativa de clube ou academia na Plataforma;
- d) utilizar as funcionalidades da Plataforma para fins diversos do treinamento esportivo.

## Cláusula 5 — Obrigações Gerais do Treinador

5.1 O Treinador compromete-se a:
- a) manter seus dados cadastrais atualizados (nome completo, CPF de forma minimizada, e-mail e telefone);
- b) utilizar a Plataforma exclusivamente para as finalidades previstas neste Termo;
- c) não compartilhar suas credenciais de acesso com terceiros (**sessão única ativa entre dispositivos** via `sessionVersion`; convidados realizam **Aceite Legal Camada 1** no primeiro acesso);
- d) não utilizar a Plataforma para fins ilícitos, fraudulentos ou que violem direitos de terceiros;
- e) **quando desejar acompanhar um atleta menor de 18 anos, orientar o respectivo responsável legal a realizar o cadastro direto na Plataforma e enviar solicitação de vínculo ao Treinador, cabendo ao Treinador apenas aceitar o convite.**

5.1.1 **Encerramento *Self-Service*:** O pedido de encerramento da conta pelo Treinador observa **carência de arrependimento de 7 (sete) dias** (`deletionScheduledFor`) antes da efetivação e anonimização prevista na Cláusula 7.

5.2 O descumprimento de qualquer obrigação prevista nesta cláusula poderá ensejar o bloqueio ou encerramento da conta, sem prejuízo da responsabilidade civil e criminal cabível.

## Cláusula 6 — Papéis LGPD e Cláusula-Resumo de DPA (Atletas Adultos)

6.1 **Atletas Adultos Cadastrados pelo Treinador:** O Treinador é o **Controlador** dos dados pessoais dos atletas adultos que cadastrar em sua carteira, nos termos da Lei nº 13.709/2018 (LGPD), cabendo-lhe:
- a) sustentar base legal legítima (execução de contrato, legítimo interesse ou consentimento, conforme aplicável) e informar os atletas sobre o uso do RKT;
- b) manter os dados atualizados e abster-se de inserir dados sensíveis de saúde em campos abertos ou áudios;
- c) repassar prontamente à Plataforma eventuais solicitações de titulares (Art. 18 da LGPD).

6.2 **Cláusula-Resumo de DPA (RKT Operadora):** Em relação aos atletas adultos cadastrados pelo Treinador, a **BE SMART LTDA (RKT)** atua como **Operadora**, tratando os dados exclusivamente conforme instruções deste Termo e do [Termo de Uso](TERMOS_DE_USO.md), mantendo medidas técnicas de segurança (identificadores opacos `cuid()`, hash de CPF/senha, isolamento lógico, RBAC, TLS, `AuditLog`), utilizando apenas os subprocessadores autorizados (**Vercel Inc.**, **Neon Inc.** e **Asaas**), auxiliando em requisições do Art. 18 da LGPD e notificando incidentes de segurança relevantes conforme a **Resolução CD/ANPD nº 15/2024**. Para conta própria, faturamento e segurança, a BE SMART LTDA atua como **Controladora**.

6.3 **Atletas Menores de 18 Anos (Bloqueio por Design):** O Treinador **não é Controlador do cadastro inicial de menores**, pois é tecnicamente impedido de cadastrá-los. Todo tratamento de dados de menores depende do cadastro e das autorizações diretas do responsável legal no [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md) e na [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md), observando-se o ECA Digital (Lei nº 15.211/2025).

6.4 Em caso de desvinculação de atleta, o histórico técnico das partidas permanece custodiado na Plataforma, e o atleta pode exercer portabilidade ou eliminação/anonimização nos termos da [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md).

6.5 O Treinador responde civil e administrativamente por danos causados a atletas vinculados decorrentes de dados falsos ou uso indevido da Plataforma, assegurado direito de regresso nos limites legais e sem afastar responsabilidade objetiva da Plataforma por falhas próprias do sistema (CDC).

## Cláusula 7 — Dados após Encerramento e Retenção Harmonizada

7.1 Em caso de encerramento da conta, o Treinador poderá exportar seus dados e os dos atletas vinculados em formato aberto dentro de 30 (trinta) dias na Plataforma ou pelo suporte (`suporte@omni-sistemas.com`).

7.2 **Gratuidade dos Direitos LGPD:** Não há cobrança de taxa indefinida de recuperação de dados para pedidos de titulares. O exercício dos direitos do **Art. 18 da LGPD** (incluindo acesso e portabilidade dos próprios dados) é **inteiramente gratuito** a qualquer tempo.

7.3 **Retenção Harmonizada:**
- a) **Dados civis após encerramento:** anonimizados irreversivelmente em até **30 (trinta) dias** (com descarte das notas de áudio vinculadas, sem retenção perpétua de voz);
- b) **Histórico técnico de partidas:** mantido de forma **permanente e anonimizada** (sem dados civis nem voz);
- c) **Registros probatórios de aceite, `AuditLog` e faturamento:** mantidos por **5 (cinco) anos** (arts. 27 CDC, 206, § 5º, I CC e legislação fiscal/CTN);
- d) **Logs de acesso:** mínimo de **6 (seis) meses** (art. 15 MCI).

7.4 Estatísticas agregadas e irreversivelmente anonimizadas ($N \ge 10$) poderão ser mantidas por prazo indeterminado.

## Cláusula 8 — Portabilidade de Dados

8.1 O Treinador tem direito à portabilidade de seus dados durante a vigência do contrato, sem custo adicional.

8.2 Cada atleta vinculado tem direito à portabilidade gratuita do próprio histórico, independentemente da conta do Treinador, conforme a [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md).

## Cláusula 9 — Transmissão de Partidas e Notas de Áudio

9.1 O Treinador declara ciência de que as partidas registradas podem ser transmitidas para espectadores convidados pelo criador da partida.

9.2 A transmissão registra exclusivamente ações de jogo anotadas (pontos, sets, games e eventos correlatos). **Não há transmissão de imagens, vídeos nem notas de áudio.**

9.3 Para partidas envolvendo atletas menores, a transmissão (`BROADCAST`) depende de autorização prévia do responsável legal, com **pseudonimização obrigatória como `Atleta #XXXXXX`** (nunca iniciais) para espectadores e anotadores externos. A revogação tem efeito imediato para novas partidas e, **em partidas `IN_PROGRESS`, ocorre somente após o término da partida**.

## Cláusula 10 — Responsabilidade da Plataforma

10.1 A Plataforma não se responsabiliza por dados incorretos, incompletos ou inverídicos informados pelo Treinador ou pelos atletas, nem por falhas decorrentes de compartilhamento de credenciais pelo Treinador, ressalvadas falhas de segurança ou vícios imputáveis ao próprio sistema.

10.2 A Plataforma emprega melhores esforços para manter o sistema operacional e comunicará interrupções programadas com antecedência razoável na Plataforma.

## Cláusula 11 — Privacidade e Documentos Vinculados

11.1 O presente Termo é complementado pelos seguintes documentos, incorporados por referência:
- a) [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- b) [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- c) [Termo de Uso da Plataforma](TERMOS_DE_USO.md);
- d) [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md).

11.2 Em caso de conflito, prevalece o documento mais específico para a situação em análise.

## Cláusula 12 — Alterações deste Termo

12.1 A Plataforma poderá alterar este Termo mediante aviso em destaque na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de **15 (quinze) dias** antes da entrada em vigor.

12.2 **Re-aceite Expresso:** Alterações substanciais que afetem bases legais, preços ou direitos do Treinador **exigirão novo aceite expresso** antes da continuidade do uso — vedado aceite tácito.

12.3 Caso o Treinador não concorde com as alterações substanciais, poderá encerrar sua conta e rescindir o plano **sem multa rescisória**.

## Cláusula 13 — Foro

13.1 Para dirimir litígios decorrentes deste Termo, fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, ressalvado o foro do domicílio do usuário quando caracterizada relação de consumo nos termos do **art. 101, I, do Código de Defesa do Consumidor (Lei nº 8.078/1990)**.

## Aceite Digital

Ao clicar em "Li e aceito os termos", o Treinador declara:
- ter lido e compreendido integralmente este Termo e os documentos vinculados ([Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md), [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md) e [Termo de Uso](TERMOS_DE_USO.md));
- ser maior de 18 (dezoito) anos e possuir plena capacidade civil;
- estar ciente de que **não pode cadastrar atletas menores de 18 anos** (bloqueio por design) e de que menores somente se vinculam mediante cadastro e solicitação do responsável legal;
- estar ciente de suas obrigações como Controlador dos atletas adultos que cadastrar;
- que todas as informações fornecidas são verdadeiras e atualizadas.

Aceite registrado com identificador opaco, versão (`2.2`), hash SHA-256 do conteúdo (`contentHash`), IP ofuscado e timestamp UTC pelo sistema da Plataforma RKT.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: degustação unificada de **3 partidas ou 30 dias** (o que ocorrer primeiro) com bloqueio de exclusão durante degustação (`TRIAL_DELETE_FORBIDDEN`), política de isenções em 2 camadas (`ACCESS_GRANT` / `FEE_DISCOUNT`), encerramento *self-service* com carência de arrependimento de 7 dias, sessão única ativa entre dispositivos (`sessionVersion`) e Aceite Legal Camada 1 no primeiro acesso de convidados.
- **Nota de esclarecimento (24/12/2026):** Incluído o item `3.5` descrevendo o cancelamento *self-service* da assinatura pessoal na tela de Dados Pessoais (encerramento imediato no gateway preservando histórico de partidas), com ressalva expressa à Cláusula 3.4.
- **Versão 2.1 (19/12/2026):** Preenchimento completo de **BE SMART LTDA** (*Omni Sistemas*), CNPJ `55.405.487/0001-84` e endereço (`CEP 80610-265`); alinhamento integral ao bloqueio por design de cadastro de menores pelo Treinador Particular (vínculo via convite do responsável); inclusão da cláusula-resumo de DPA para atletas adultos; redução da multa moratória para **2%** (art. 52, § 1º CDC) e da multa rescisória anual para **10%** com isenção por falha/alteração unilateral; remoção da taxa indefinida de recuperação de dados (gratuidade art. 18 LGPD); D+5 sem congelar partidas `IN_PROGRESS`; retenção harmonizada; re-aceite expresso (sem aceite tácito); remoção de promessa de e-mail automático em D+0; substituição de referências `4.1–4.3` por links `.md`; evidência de aceite com SHA-256 e IP ofuscado.
- **Versão 1.0:** Versão inicial.

*Versão 2.2 — 31/12/2026 · BE SMART LTDA (Omni Sistemas) — Plataforma RKT — Curitiba/PR*


---

### Adendo — Pós-Degustação (v2.2 — pendente de revisão jurídica formal)

Encerrada a degustação de **3 partidas ou 30 dias** (o que ocorrer primeiro) sem assinatura ativa, aplicam-se **avisos in-app** (D+0, D+15, D+23 e D+29): **D+0 a D+30** em modo consulta (**sem congelar `IN_PROGRESS`**, exportação gratuita LGPD); **D+30 a D+60** carência fria (reativação via plano e direitos LGPD gratuitos via `suporte@omni-sistemas.com`); **após D+60 (+ até 30d técnicos)** anonimização irreversível dos dados civis e **descarte das notas de áudio**, mantendo histórico técnico anonimizado, logs Marco Civil (6 meses) e `AuditLog`/aceites (5 anos).
