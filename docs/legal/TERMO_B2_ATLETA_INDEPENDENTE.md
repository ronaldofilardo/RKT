# B.2 — Termo de Adesão — Atleta Independente

**Plataforma RKT | Versão 2.2 | Vigência: 31/12/2026 | Curitiba/PR**

## Preâmbulo

O presente Termo de Adesão ("Termo") é celebrado entre:

**CONTRATADA:** **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265**, doravante denominada simplesmente "Plataforma" ou "RKT";

e

**ATLETA:** pessoa física maior de 18 (dezoito) anos identificada no momento do aceite digital, que se cadastra na Plataforma de forma independente, sem vínculo com clube ou academia, doravante denominada simplesmente "Atleta". *(Atletas menores de 18 anos sem vínculo com CT não aderem diretamente a este Termo: o cadastro e a gestão das autorizações são realizados pelo responsável legal nos termos de [TERMO_B3_RESPONSAVEL_MENOR.md](TERMO_B3_RESPONSAVEL_MENOR.md) e [TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md).)*

Ao concluir o fluxo de cadastro e clicar em "Li e aceito os termos", o Atleta declara ter lido, compreendido e concordado integralmente com as disposições deste Termo, que passa a ter força de contrato entre as partes nos termos da **MP nº 2.200-2/2001 (art. 10, § 2º)**, da **Lei nº 14.063/2020** e do **art. 107 do Código Civil**.

---

## Cláusula 1 — Objeto

1.1 O presente Termo regula o acesso do Atleta à Plataforma RKT para criação, registro e acompanhamento de partidas, acesso ao próprio histórico, estatísticas e eventual participação voluntária no Pool Público de Atletas (`poolVisible`), de forma independente.

1.2 O Atleta que vier a se vincular a um clube ou academia durante a vigência deste Termo passará a observar também as condições específicas daquele vínculo, sem prejuízo deste instrumento para o uso independente. **Distinção canônica:** este Termo aplica-se ao **Atleta Independente** (conta própria `CONFIRMED`, sem vínculo ativo com CT) e **não se confunde com o Atleta Avulso** (adversário ocasional sem conta `PROVISIONAL`, cadastrado apenas com o nome em partidas privadas). Em caso de encerramento do vínculo com academia, o atleta retorna à sua franquia pessoal de degustação (com aviso de transição em `/vinculo-encerrado`). Histórico provisório compatível pode ser unificado via fluxo controlado de reivindicação (**deep merge** via `AthleteClaim`).

## Cláusula 2 — Plano e Billing

2.1 O acesso às funcionalidades pagas do perfil Atleta Independente está condicionado à contratação do plano *Atleta Pro*, conforme condições e valores vigentes na Plataforma no momento do cadastro (processamento financeiro via **Asaas**). Novos cadastros contam com **degustação unificada de 3 (três) partidas ou 30 (trinta) dias** (o que ocorrer primeiro), durante a qual **não é permitida a exclusão de partidas** (`TRIAL_DELETE_FORBIDDEN`). Eventuais cortesias ou descontos seguem a **política de isenções em 2 camadas** (`ACCESS_GRANT` / `FEE_DISCOUNT`).

2.2 O valor do plano, a periodicidade de cobrança (mensal ou anual) e os recursos incluídos são informados no momento da contratação, podendo ser reajustados anualmente com base na variação do IPCA, mediante aviso na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de 30 (trinta) dias. Caso não concorde com o reajuste, o Atleta poderá rescindir o plano **sem multa** antes da vigência do novo valor.

2.3 O Atleta declara ciência de que a contratação de plano anual observa as regras de cancelamento e multa proporcional da Cláusula 3.

## Cláusula 3 — Inadimplência, Suspensão e Rescisão

3.1 Em caso de não pagamento na data de vencimento, a Plataforma adotará as seguintes medidas, em ordem:
- a) **D+0 (vencimento):** alerta na Plataforma (e/ou por e-mail quando habilitado);
- b) **D+5:** entrada em modo consulta — o Atleta fica impedido de criar novas partidas, podendo consultar o histórico das partidas já finalizadas. **Partidas já em andamento (`IN_PROGRESS`) não são congeladas**, permitindo sua conclusão técnica normal;
- c) **D+30:** rescisão automática de pleno direito, independentemente de notificação judicial ou extrajudicial.

3.2 O Atleta poderá reativar seu acesso entre D+30 e D+60, mediante pagamento integral do débito em aberto acrescido de **multa moratória de 2% (dois por cento)** sobre o valor inadimplido (art. 52, § 1º, do CDC).

3.3 Após D+60 sem regularização, a conta torna-se inativa e aplicam-se os prazos da Cláusula 6. Enquanto não houver anonimização/exclusão definitiva, o Atleta poderá solicitar reativação junto ao suporte (`suporte@omni-sistemas.com`), mediante regularização financeira ou contratação de novo plano vigente.

3.4 Em caso de cancelamento antecipado de plano anual por iniciativa imotivada do Atleta, será devida **multa rescisória de 10% (dez por cento)** sobre o valor das parcelas vincendas até o término do período contratado. **A multa não se aplica** em caso de falha comprovada do serviço imputável à Plataforma, reajuste (Cláusula 2.2), discordância de alteração unilateral substancial (Cláusula 11.3) ou mútuo acordo.

3.5 **Cancelamento *Self-Service*:** O Atleta pode solicitar o cancelamento da assinatura pessoal diretamente na tela de **Dados Pessoais** (opção exibida na interface para assinaturas com status `ACTIVE` ou `PAST_DUE`), encerrando imediatamente a assinatura e sua renovação automática no gateway de pagamento (`CANCELED`) e **preservando o histórico de partidas**, **ressalvada expressamente a Cláusula 3.4** quanto à multa rescisória de plano anual quando aplicável e sem hipótese de isenção.

## Cláusula 4 — Acesso, Funcionalidades e Pool Público

4.1 O plano *Atleta Pro* confere ao Atleta as seguintes funcionalidades:
- a) criação de partidas e convite de adversários e anotadores;
- b) acesso ao próprio histórico completo de partidas, estatísticas e relatórios;
- c) partidas ilimitadas;
- d) gravação de notas de áudio táticas vinculadas às próprias partidas (armazenadas no banco PostgreSQL/Neon, sem biometria e sujeitas à exclusão pontual `clearAudioNote`);
- e) participação no **Pool Público de Atletas (`poolVisible`)**: novos cadastros de **atletas adultos (18+) não-provisionais** iniciam com `poolVisible = true` por padrão, com **opt-out imediato** em `Dados Pessoais`, permitindo localização apenas por `athleteCode` ou `nickname` (sem exposição de CPF ou contatos).

4.2 É expressamente vedado ao Atleta:
- a) acessar dados de outros atletas, treinadores ou partidas sem convite ou autorização específica;
- b) cadastrar treinadores ou outros atletas;
- c) exercer qualquer função administrativa na Plataforma.

## Cláusula 5 — Obrigações Gerais do Atleta

5.1 O Atleta compromete-se a:
- a) manter seus dados cadastrais atualizados (nome completo, CPF de forma minimizada, e-mail e telefone);
- b) utilizar a Plataforma exclusivamente para as finalidades previstas neste Termo;
- c) não compartilhar suas credenciais de acesso com terceiros (**sessão única ativa entre dispositivos** via `sessionVersion`);
- d) não utilizar a Plataforma para fins ilícitos, fraudulentos ou que violem direitos de terceiros.

5.2 O descumprimento de qualquer obrigação prevista nesta cláusula poderá ensejar o bloqueio ou encerramento da conta, sem prejuízo da responsabilidade civil e criminal cabível.

## Cláusula 6 — Dados após Encerramento e Retenção Harmonizada

6.1 Em caso de encerramento da conta, o Atleta poderá exportar seus dados em formato aberto dentro de 30 (trinta) dias diretamente na Plataforma ou pelo suporte (`suporte@omni-sistemas.com`).

6.2 **Gratuidade dos Direitos LGPD:** Não há cobrança de taxa indefinida de recuperação de dados para pedidos de titulares. O exercício dos direitos do **Art. 18 da LGPD** (incluindo acesso e portabilidade dos próprios dados) é **inteiramente gratuito** a qualquer tempo.

6.3 **Retenção Harmonizada:**
- a) **Dados civis após encerramento:** anonimizados irreversivelmente em até **30 (trinta) dias** (com descarte das notas de áudio vinculadas, sem retenção perpétua de voz);
- b) **Histórico técnico de partidas:** mantido de forma **permanente e anonimizada** (sem dados civis nem voz), preservando os resultados de adversários;
- c) **Registros probatórios de aceite, `AuditLog` e faturamento:** mantidos por **5 (cinco) anos** (arts. 27 CDC, 206, § 5º, I CC e legislação fiscal/CTN);
- d) **Logs de acesso:** mínimo de **6 (seis) meses** (art. 15 MCI).

6.4 Estatísticas agregadas e irreversivelmente anonimizadas ($N \ge 10$) poderão ser mantidas por prazo indeterminado.

## Cláusula 7 — Portabilidade e Exclusão de Dados

7.1 O Atleta tem direito à portabilidade gratuita de seus dados a qualquer tempo durante a vigência do contrato ou mediante solicitação ao Encarregado (`suporte@omni-sistemas.com`).

7.2 O Atleta pode solicitar o encerramento *self-service* de sua conta (com **carência de arrependimento de 7 dias**, `deletionScheduledFor`) e anonimização de seus dados civis a qualquer tempo, o que implica:
- a) encerramento do acesso à Plataforma;
- b) anonimização irreversível dos dados civis e descarte das notas de áudio vinculadas em até **30 (trinta) dias**, com guarda apenas dos registros probatórios/fiscais previstos na Cláusula 6.3;
- c) incidência da multa rescisória da Cláusula 3.4 somente quando aplicável a plano anual e inexistente hipótese de isenção.

7.3 O histórico técnico das partidas em que o Atleta participou como adversário ou convidado permanece preservado de forma **anonimizada** para integridade dos resultados de terceiros.

## Cláusula 8 — Transmissão de Partidas e Direito de Oposição

8.1 O Atleta declara ciência de que as partidas registradas podem ser transmitidas para espectadores convidados pelo criador da partida.

8.2 A transmissão registra exclusivamente ações de jogo anotadas (pontos, sets, games e eventos correlatos). **Não há transmissão de imagens, vídeos nem notas de áudio.**

8.3 **Direito de Oposição (Art. 18, § 2º, LGPD):** O Atleta pode solicitar a desativação da transmissão de partidas em que participe diretamente ao criador da partida **ou** exercer seu direito de oposição junto à Plataforma pelo canal de Suporte/DPO (`suporte@omni-sistemas.com`), que intermediará e analisará a solicitação gratuitamente nos termos da LGPD.

## Cláusula 9 — Responsabilidade da Plataforma

9.1 A Plataforma não se responsabiliza por dados incorretos, incompletos ou inverídicos informados pelo Atleta, nem por falhas decorrentes de compartilhamento de credenciais pelo Atleta, ressalvada a responsabilidade objetiva prevista no CDC por falhas de segurança ou vícios imputáveis ao próprio sistema.

9.2 A Plataforma emprega melhores esforços para manter o sistema operacional e comunicará interrupções programadas com antecedência razoável na Plataforma.

## Cláusula 10 — Privacidade e Documentos Vinculados

10.1 O presente Termo é complementado pelos seguintes documentos, incorporados por referência:
- a) [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- b) [Termo de Uso da Plataforma](TERMOS_DE_USO.md).

10.2 Em caso de conflito, prevalece o documento mais específico para a situação em análise.

## Cláusula 11 — Alterações deste Termo

11.1 A Plataforma poderá alterar este Termo mediante aviso em destaque na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de **15 (quinze) dias** antes da entrada em vigor.

11.2 **Re-aceite Expresso:** Alterações substanciais que afetem bases legais, preços ou direitos do Atleta **exigirão novo aceite expresso** antes da continuidade do uso — vedado aceite tácito.

11.3 Caso o Atleta não concorde com as alterações substanciais, poderá encerrar sua conta e rescindir o plano **sem multa rescisória**.

## Cláusula 12 — Foro

12.1 Para dirimir quaisquer litígios decorrentes deste Termo, fica eleito o foro do domicílio do Atleta, nos termos do **art. 101, inciso I, do Código de Defesa do Consumidor (Lei nº 8.078/1990)**.

## Aceite Digital

Ao clicar em "Li e aceito os termos", o Atleta declara:
- ter lido e compreendido integralmente este Termo e os documentos vinculados ([Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md) e [Termo de Uso](TERMOS_DE_USO.md));
- ser maior de 18 (dezoito) anos e possuir plena capacidade civil;
- que todas as informações fornecidas são verdadeiras e atualizadas.

Aceite registrado com identificador opaco, versão (`2.2`), hash SHA-256 do conteúdo (`contentHash`), IP ofuscado e timestamp UTC pelo sistema da Plataforma RKT.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: distinção canônica **Atleta Independente × Atleta Avulso**, retorno à franquia pessoal pós-saída de academia (`/vinculo-encerrado`) e **deep merge** via `AthleteClaim`; degustação unificada (**3 partidas ou 30 dias**) com bloqueio de exclusão (`TRIAL_DELETE_FORBIDDEN`) e política de isenções em 2 camadas; encerramento *self-service* com carência de 7 dias; sessão única ativa (`sessionVersion`); e `poolVisible = true` por padrão para novos adultos 18+ (com opt-out imediato).
- **Nota de esclarecimento (24/12/2026):** Incluído o item `3.5` descrevendo o cancelamento *self-service* da assinatura pessoal na tela de Dados Pessoais (encerramento imediato no gateway preservando histórico de partidas), com ressalva expressa à Cláusula 3.4.
- **Versão 2.1 (19/12/2026):** Preenchimento completo de **BE SMART LTDA** (*Omni Sistemas*), CNPJ `55.405.487/0001-84` e endereço (`CEP 80610-265`); inclusão de referência ao fluxo de menor autônomo via B.3 e Termo de Consentimento; inclusão de Pool Público (`poolVisible`) e notas de áudio (`clearAudioNote`); redução da multa moratória para **2%** (art. 52, § 1º CDC) e da multa rescisória anual para **10%** com isenção por falha/alteração unilateral; remoção da taxa indefinida de recuperação de dados (gratuidade art. 18 LGPD); D+5 sem congelar partidas `IN_PROGRESS`; garantia de intermediação do direito de oposição (8.3); retenção harmonizada (anonimização em 30 dias + guarda probatória de 5 anos); re-aceite expresso (sem aceite tácito); remoção de promessa de e-mail automático em D+0; substituição de referências `4.1/4.3` por links `.md`; evidência de aceite com SHA-256 e IP ofuscado.
- **Versão 1.0:** Versão inicial.

*Versão 2.2 — 31/12/2026 · BE SMART LTDA (Omni Sistemas) — Plataforma RKT — Curitiba/PR*


---

### Adendo — Pós-Degustação (v2.2 — pendente de revisão jurídica formal)

Encerrada a degustação de **3 partidas ou 30 dias** (o que ocorrer primeiro) sem assinatura ativa, aplicam-se **avisos in-app** (D+0, D+15, D+23 e D+29): **D+0 a D+30** em modo consulta (**sem congelar `IN_PROGRESS`**, exportação gratuita LGPD); **D+30 a D+60** carência fria (reativação via plano e direitos LGPD gratuitos via `suporte@omni-sistemas.com`); **após D+60 (+ até 30d técnicos)** anonimização irreversível dos dados civis e **descarte das notas de áudio**, mantendo histórico técnico anonimizado, logs Marco Civil (6 meses) e `AuditLog`/aceites (5 anos).
