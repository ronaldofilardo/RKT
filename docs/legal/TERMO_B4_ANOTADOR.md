# B.4 — Termo de Adesão — Anotador

**Plataforma RKT | Versão 2.2 | Vigência: 31/12/2026 | Curitiba/PR**

## Preâmbulo

O presente Termo de Adesão ("Termo") é celebrado entre:

**CONTRATADA:** **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265**, doravante denominada simplesmente "Plataforma" ou "RKT";

e

**ANOTADOR:** pessoa física maior de 18 (dezoito) anos identificada no momento do aceite digital, que contrata plano próprio na Plataforma com a finalidade de anotar partidas, doravante denominada simplesmente "Anotador".

Ao concluir o fluxo de cadastro e clicar em "Li e aceito os termos", o Anotador declara ter lido, compreendido e concordado integralmente com as disposições deste Termo, que passa a ter força de contrato entre as partes nos termos da **MP nº 2.200-2/2001 (art. 10, § 2º)**, da **Lei nº 14.063/2020** e do **art. 107 do Código Civil**.

---

## Cláusula 1 — Objeto

1.1 O presente Termo regula o acesso do Anotador à Plataforma RKT para realização de anotações de partidas (incluindo notas de áudio táticas) e acesso ao histórico e às estatísticas das partidas nas quais atuou como anotador.

1.2 O Anotador cadastra-se por iniciativa própria e **contrata plano pago próprio**, independentemente de vínculo empregatício com clube, academia ou treinador.

1.3 O acesso às partidas para fins de anotação depende de habilitação prévia pelo gestor do clube, pelo treinador particular ou pelo atleta independente responsável pela criação da partida.

## Cláusula 2 — Plano e Billing

2.1 O acesso à Plataforma pelo Anotador está condicionado à contratação de um dos planos disponíveis para o perfil de Anotador, conforme tabela vigente na Plataforma no momento do cadastro (processamento financeiro via **Asaas**). Novos cadastros contam com **degustação unificada de 3 (três) partidas ou 30 (trinta) dias** (o que ocorrer primeiro), durante a qual **não é permitida a exclusão de partidas** (`TRIAL_DELETE_FORBIDDEN`). Eventuais cortesias ou descontos seguem a **política de isenções em 2 camadas** (`ACCESS_GRANT` / `FEE_DISCOUNT`).

2.2 O valor do plano, a periodicidade de cobrança (mensal ou anual) e os recursos incluídos são informados no momento da contratação, podendo ser reajustados anualmente com base na variação do IPCA, mediante aviso na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de 30 (trinta) dias. Caso não concorde com o reajuste, o Anotador poderá rescindir o plano **sem multa** antes da vigência do novo valor.

2.3 O Anotador declara ciência de que a contratação de plano anual observa as regras de cancelamento e multa proporcional da Cláusula 3.

## Cláusula 3 — Inadimplência, Suspensão e Rescisão

3.1 Em caso de não pagamento na data de vencimento, a Plataforma adotará as seguintes medidas, em ordem:
- a) **D+0 (vencimento):** alerta na Plataforma (e/ou por e-mail quando habilitado);
- b) **D+5:** entrada em modo consulta — o Anotador fica impedido de iniciar novas anotações de partidas, podendo consultar o histórico das partidas já finalizadas nas quais atuou. **Partidas já em andamento (`IN_PROGRESS`) não são congeladas**, permitindo sua conclusão técnica normal;
- c) **D+30:** rescisão automática de pleno direito, independentemente de notificação judicial ou extrajudicial.

3.2 O Anotador poderá reativar seu acesso entre D+30 e D+60, mediante pagamento integral do débito em aberto acrescido de **multa moratória de 2% (dois por cento)** sobre o valor inadimplido (art. 52, § 1º, do CDC).

3.3 Após D+60 sem regularização, a conta torna-se inativa e aplicam-se os prazos da Cláusula 9. Enquanto não houver anonimização/exclusão definitiva, o Anotador poderá solicitar reativação junto ao suporte (`suporte@omni-sistemas.com`), mediante regularização financeira ou contratação de novo plano vigente.

3.4 Em caso de cancelamento antecipado de plano anual por iniciativa imotivada do Anotador, será devida **multa rescisória de 10% (dez por cento)** sobre o valor das parcelas vincendas até o término do período contratado. **A multa não se aplica** em caso de falha comprovada do serviço imputável à Plataforma, reajuste (Cláusula 2.2), discordância de alteração unilateral substancial (Cláusula 11.3) ou mútuo acordo.

3.5 A Plataforma reserva-se o direito de rescindir este Termo imediatamente, sem direito a reembolso do saldo vincendo (ressalvado o eventual acerto proporcional de serviços não prestados fora de culpa do Anotador), em caso de descumprimento grave das obrigações previstas nas **Cláusulas 5, 6 e 7**, especialmente nas hipóteses de violação de sigilo, proteção de menores ou acesso indevido a dados de terceiros.

## Cláusula 4 — Acesso, Escopo da Anotação e Notas de Áudio

4.1 O Anotador tem acesso exclusivamente às partidas para as quais foi previamente habilitado pelo responsável pela criação da partida, podendo gravar notas de áudio táticas de curta duração vinculadas aos lances.

4.2 **Regras de Notas de Áudio:** As notas de áudio são armazenadas em área restrita no banco PostgreSQL/Neon, sem processamento biométrico, e **nunca são transmitidas a espectadores**. É proibido gravar conversas de terceiros, ofensas, discriminações ou dados médicos/de saúde. O titular ou responsável pode solicitar a **exclusão pontual de qualquer nota de áudio (`clearAudioNote`)** a qualquer tempo.

4.3 O acesso do Anotador não inclui o histórico geral do clube, da academia ou de outros usuários da Plataforma.

4.4 É expressamente vedado ao Anotador:
- a) criar, editar administrativamente ou encerrar partidas fora das permissões concedidas;
- b) cadastrar atletas, treinadores ou outros usuários;
- c) acessar dados de usuários ou partidas fora do escopo previsto nesta cláusula;
- d) exercer qualquer função administrativa na Plataforma.

## Cláusula 5 — Obrigações Gerais do Anotador

5.1 O Anotador compromete-se a:
- a) manter seus dados cadastrais atualizados (nome completo, CPF de forma minimizada, e-mail e telefone);
- b) utilizar a Plataforma exclusivamente para as finalidades previstas neste Termo;
- c) não compartilhar suas credenciais de acesso com terceiros (**sessão única ativa entre dispositivos** via `sessionVersion`; convidados concluem **Aceite Legal Camada 1** no primeiro acesso);
- d) não delegar a terceiros a realização das anotações para as quais foi habilitado;
- e) realizar as anotações de forma fiel aos eventos ocorridos na partida, abstendo-se de registros inverídicos ou manipulados.

5.2 O descumprimento de qualquer obrigação prevista nesta cláusula poderá ensejar o bloqueio ou encerramento imediato da conta, sem prejuízo da responsabilidade civil e criminal cabível. Na anotação de partidas, o Anotador observa a distinção canônica entre **Atleta Independente** (conta própria `CONFIRMED`) e **Atleta Avulso** (`PROVISIONAL`, sem conta e sempre pseudonimizado para terceiros).

5.3 **Encerramento *Self-Service*:** O pedido de encerramento da conta pelo Anotador observa **carência de arrependimento de 7 (sete) dias** (`deletionScheduledFor`) antes da efetivação e anonimização prevista na Cláusula 9.

## Cláusula 6 — Acesso e Visibilidade de Atletas Menores (ECA Digital)

6.1 Em razão da natureza da atividade de anotação, o Anotador poderá atuar em partidas que envolvam atletas menores de 18 (dezoito) anos.

6.2 O Anotador declara ciência e aceite integral das regras de proteção de dados de menores da [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md) (ECA Digital — Lei nº 15.211/2025), comprometendo-se a:
- a) **Regra de Visibilidade:** visualizar o **nome civil completo do menor somente quando integrar o grupo diretamente envolvido na partida**; fora desse grupo (listagens externas, visualizações públicas ou sem vínculo direto com a partida), visualizar **exclusivamente o pseudônimo aleatório estável por partida `Atleta #XXXXXX`** (6 dígitos hexadecimais — nunca iniciais);
- b) não registrar, armazenar, divulgar ou compartilhar, por qualquer meio, dados ou nomes de atletas menores acessados no contexto das partidas;
- c) não utilizar quaisquer dados de atletas menores para finalidade diversa da anotação da partida específica para a qual foi habilitado.

6.3 O descumprimento desta cláusula configura violação grave, sujeitando o Anotador ao encerramento imediato da conta e à responsabilização civil, administrativa e criminal nos termos da LGPD (Lei nº 13.709/2018), do ECA (Lei nº 8.069/1990) e do ECA Digital (Lei nº 15.211/2025).

## Cláusula 7 — Sigilo e Uso Restrito dos Dados

7.1 O Anotador obriga-se a manter absoluto sigilo sobre todos os dados de partidas, atletas, comentários e notas de áudio acessados na Plataforma no exercício de sua função.

7.2 É expressamente vedado ao Anotador utilizar dados acessados na Plataforma para qualquer finalidade além da anotação das partidas autorizadas, incluindo:
- a) compartilhamento com terceiros, a qualquer título;
- b) uso para fins comerciais, publicitários ou de apostas;
- c) divulgação em redes sociais, aplicativos de mensagens ou qualquer outro meio.

7.3 A obrigação de sigilo prevista nesta cláusula subsiste após o encerramento deste Termo, por prazo indeterminado.

## Cláusula 8 — Responsabilidade por Anotações

8.1 O Anotador responde pela veracidade e fidelidade das anotações e áudios que registrar nas partidas para as quais foi habilitado.

8.2 Anotações indevidas, manipuladas ou intencionalmente incorretas sujeitam o Anotador a:
- a) encerramento imediato da conta;
- b) responsabilização civil pelos danos causados aos atletas, treinadores, gestores e à Plataforma;
- c) responsabilização criminal, quando configurarem ilícito penal.

8.3 A Plataforma não responde pela veracidade esportiva dos pontos inseridos pelo Anotador no exercício de sua função. **Esta cláusula não exclui nem limita a responsabilidade legal cogente da BE SMART LTDA perante titulares ou consumidores por falhas de segurança ou vícios imputáveis ao próprio sistema** (LGPD e CDC).

## Cláusula 9 — Dados após Encerramento e Retenção Harmonizada

9.1 Em caso de encerramento da conta, o Anotador poderá exportar seus dados em formato aberto dentro de 30 (trinta) dias diretamente na Plataforma ou pelo suporte (`suporte@omni-sistemas.com`).

9.2 **Gratuidade dos Direitos LGPD:** Não há cobrança de taxa indefinida de recuperação de dados para pedidos de titulares. O exercício dos direitos do **Art. 18 da LGPD** é **inteiramente gratuito** a qualquer tempo.

9.3 **Retenção Harmonizada:**
- a) **Dados civis após encerramento:** anonimizados irreversivelmente em até **30 (trinta) dias** (com descarte das notas de áudio vinculadas à sua conta que não devam permanecer sob base legal específica);
- b) **Histórico técnico de partidas:** mantido de forma **permanente e anonimizada** (sem dados civis nem voz);
- c) **Registros probatórios de aceite, `AuditLog` e faturamento:** mantidos por **5 (cinco) anos** (arts. 27 CDC, 206, § 5º, I CC e legislação fiscal/CTN);
- d) **Logs de acesso:** mínimo de **6 (seis) meses** (art. 15 MCI).

9.4 Estatísticas agregadas e irreversivelmente anonimizadas ($N \ge 10$) poderão ser mantidas por prazo indeterminado.

## Cláusula 10 — Privacidade e Documentos Vinculados

10.1 O presente Termo é complementado pelos seguintes documentos, incorporados por referência:
- a) [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- b) [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- c) [Termo de Uso da Plataforma](TERMOS_DE_USO.md).

10.2 Em caso de conflito, prevalece o documento mais específico para a situação em análise.

## Cláusula 11 — Alterações deste Termo

11.1 A Plataforma poderá alterar este Termo mediante aviso em destaque na Plataforma (e/ou por e-mail quando habilitado) com antecedência mínima de **15 (quinze) dias** antes da entrada em vigor.

11.2 **Re-aceite Expresso:** Alterações substanciais que afetem bases legais, preços ou direitos do Anotador **exigirão novo aceite expresso** antes da continuidade do uso — vedado aceite tácito.

11.3 Caso o Anotador não concorde com as alterações substanciais, poderá encerrar sua conta e rescindir o plano **sem multa rescisória**.

## Cláusula 12 — Foro

12.1 Para dirimir litígios decorrentes deste Termo, fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, ressalvado o foro do domicílio do usuário quando caracterizada relação de consumo nos termos do **art. 101, I, do Código de Defesa do Consumidor (Lei nº 8.078/1990)**.

## Aceite Digital

Ao clicar em "Li e aceito os termos", o Anotador declara:
- ter lido e compreendido integralmente este Termo e os documentos vinculados ([Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md), [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md) e [Termo de Uso](TERMOS_DE_USO.md));
- ser maior de 18 (dezoito) anos e possuir plena capacidade civil;
- estar ciente das regras de visibilidade e proteção de atletas menores (Cláusula 6), do sigilo (Cláusula 7) e das regras para notas de áudio (Cláusula 4.2);
- que todas as informações fornecidas são verdadeiras e atualizadas.

Aceite registrado com identificador opaco, versão (`2.2`), hash SHA-256 do conteúdo (`contentHash`), IP ofuscado e timestamp UTC pelo sistema da Plataforma RKT.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: degustação unificada (**3 partidas ou 30 dias**, o que ocorrer primeiro) com bloqueio de exclusão (`TRIAL_DELETE_FORBIDDEN`), política de isenções em 2 camadas (`ACCESS_GRANT` / `FEE_DISCOUNT`), encerramento *self-service* com carência de arrependimento de 7 dias, sessão única ativa entre dispositivos (`sessionVersion`), Aceite Legal Camada 1 no primeiro acesso de convidados e distinção **Atleta Independente × Atleta Avulso**.
- **Versão 2.1 (19/12/2026):** Preenchimento completo de **BE SMART LTDA** (*Omni Sistemas*), CNPJ `55.405.487/0001-84` e endereço (`CEP 80610-265`); manutenção do plano pago próprio; substituição de "iniciais" pela regra real de visibilidade (nome completo no grupo diretamente envolvido na partida; **`Atleta #XXXXXX`** fora dele); inclusão de notas de áudio e `clearAudioNote`; correção da remissão em 3.5 para incluir a **Cláusula 7** (sigilo); ajuste da cláusula 8.3 para não afastar responsabilidade legal cogente (LGPD/CDC); redução da multa moratória para **2%** (art. 52, § 1º CDC) e da multa rescisória anual para **10%** com isenção por falha/alteração unilateral; remoção da taxa indefinida de recuperação de dados (gratuidade art. 18 LGPD); D+5 sem congelar partidas `IN_PROGRESS`; retenção harmonizada; re-aceite expresso (sem aceite tácito); remoção de promessa de e-mail automático em D+0; substituição de referências `4.1–4.3` por links `.md`; evidência de aceite com SHA-256 e IP ofuscado.
- **Versão 1.0:** Versão inicial.

*Versão 2.2 — 31/12/2026 · BE SMART LTDA (Omni Sistemas) — Plataforma RKT — Curitiba/PR*


---

### Adendo — Pós-Degustação (v2.2 — pendente de revisão jurídica formal)

Encerrada a degustação de **3 partidas ou 30 dias** (o que ocorrer primeiro) sem assinatura ativa, aplicam-se **avisos in-app** (D+0, D+15, D+23 e D+29): **D+0 a D+30** em modo consulta (**sem congelar `IN_PROGRESS`**, exportação gratuita LGPD); **D+30 a D+60** carência fria (reativação via plano e direitos LGPD gratuitos via `suporte@omni-sistemas.com`); **após D+60 (+ até 30d técnicos)** anonimização irreversível dos dados civis e **descarte das notas de áudio**, mantendo histórico técnico anonimizado, logs Marco Civil (6 meses) e `AuditLog`/aceites (5 anos).
