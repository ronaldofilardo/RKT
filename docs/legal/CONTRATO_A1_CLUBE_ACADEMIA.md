# A.1 — Contrato de Prestação de Serviços

**Plataforma RKT ↔ Clube/Academia | Versão 2.2 | Vigência: 31/12/2026 | Curitiba/PR**

## Preâmbulo

O presente Contrato de Prestação de Serviços ("Contrato") é celebrado entre:

**CONTRATADA:** **BE SMART LTDA** (nome fantasia **Omni Sistemas**), pessoa jurídica de direito privado, inscrita no CNPJ sob o nº **55.405.487/0001-84**, com sede na **Av. República Argentina, 2773 – Portão, Curitiba/PR, CEP 80610-265**, doravante denominada simplesmente "Plataforma" ou "RKT";

e

**CONTRATANTE:** pessoa jurídica identificada no momento do aceite digital, inscrita no CNPJ sob o nº informado no cadastro, representada por seu representante legal devidamente constituído (com comprovação de poderes mediante contrato social, estatuto, ata de eleição ou procuração vigente quando solicitada no onboarding), doravante denominada simplesmente "Clube" ou "Academia".

As partes acima identificadas têm entre si justo e contratado o presente instrumento, que se regerá pelas cláusulas e condições a seguir estipuladas, incluindo o **Anexo I — Adendo de Tratamento de Dados (DPA — LGPD)**, às quais ambas as partes aderem de forma livre, consciente e expressa.

Ao concluir o fluxo de contratação e clicar em "Li e aceito os termos", o representante legal do Clube declara possuir plenos poderes para vincular a pessoa jurídica e que ambos leram, compreenderam e concordaram integralmente com as disposições deste Contrato, que passa a ter força de contrato bilateral a partir desse momento, nos termos do **art. 10, § 2º, da Medida Provisória nº 2.200-2/2001**, da **Lei nº 14.063/2020** e do **art. 107 do Código Civil**.

---

## Cláusula 1 — Objeto e Escopo

1.1 A Plataforma se obriga a prestar ao Clube acesso ao sistema RKT de registro, anotação e gestão de partidas de tênis, incluindo:
- a) painel administrativo para gestão de treinadores, atletas e partidas;
- b) ferramentas de anotação de partidas em tempo real (com contingência offline no navegador);
- c) geração de relatórios, estatísticas e histórico de partidas;
- d) funcionalidades de transmissão de partidas para espectadores convidados (com pseudonimização obrigatória de menores como `Atleta #XXXXXX`);
- e) gravação de notas de áudio táticas vinculadas às partidas (armazenadas em área restrita no banco PostgreSQL/Neon, sem biometria e com direito à exclusão pontual `clearAudioNote`);
- f) demais funcionalidades descritas no plano contratado, conforme tabela vigente na Plataforma.

1.2 O escopo dos serviços é o definido pelo plano contratado na data de assinatura deste Contrato. Funcionalidades adicionais não inclusas no plano contratado poderão ser oferecidas mediante adesão a plano superior ou contratação de módulos adicionais.

1.3 A Plataforma é fornecida no modelo SaaS (*Software as a Service*), hospedada em infraestrutura de terceiros (**Vercel Inc.** e **Neon Inc.**), com processamento financeiro via **Asaas Gestão Financeira Instituição de Pagamento S.A.**, sem instalação local no Clube.

## Cláusula 2 — Plano Contratado e Billing

2.1 O Clube contrata o plano identificado no momento do aceite digital — *Academia Performance* ou *Academia Full* — cujas condições, quota de treinadores, quota de atletas ativos, recursos incluídos e valores são os informados na Plataforma na data da contratação. Novas Academias contam com **degustação gratuita de 30 (trinta) dias** exibida em banner persistente (durante a qual não é permitida a exclusão de partidas).

2.2 A inclusão de treinadores ou atletas além das quotas do plano contratado está sujeita ao pagamento de valores adicionais por treinador e por atleta, conforme tabela vigente na Plataforma.

2.3 A cobrança é realizada de forma antecipada, mensal ou anual conforme a periodicidade escolhida pelo Clube no momento da contratação.

2.4 O Clube é responsável pela veracidade e atualização dos dados de pagamento cadastrados na Plataforma. Falhas de cobrança decorrentes de dados incorretos ou desatualizados não isentam o Clube das obrigações deste Contrato.

## Cláusula 3 — Reajuste Anual

3.1 Os valores do plano contratado poderão ser reajustados anualmente, a partir do 12º (décimo segundo) mês de vigência, com base na variação acumulada do IPCA (Índice Nacional de Preços ao Consumidor Amplo) no período, ou outro índice oficial que vier a substituí-lo.

3.2 O reajuste será comunicado ao Clube mediante **aviso na Plataforma (e/ou por e-mail quando habilitado)** com antecedência mínima de 30 (trinta) dias antes da data de entrada em vigor.

3.3 Caso o Clube não concorde com o reajuste, poderá rescindir este Contrato sem multa rescisória, desde que a solicitação de rescisão seja efetuada antes da data de vigência do novo valor, nos termos da Cláusula 5.

## Cláusula 4 — Inadimplência e Suspensão

4.1 Em caso de não pagamento na data de vencimento, a Plataforma adotará as seguintes medidas, em ordem:
- a) **D+0 (vencimento):** alerta no painel administrativo da Plataforma (e/ou por e-mail quando habilitado) ao representante legal cadastrado;
- b) **D+5:** entrada em modo consulta — o Clube, seus treinadores e atletas vinculados ficam impedidos de criar novas partidas ou realizar novos cadastros/edições administrativas, podendo consultar o histórico das partidas já finalizadas. **Partidas já em andamento (`IN_PROGRESS`) não são congeladas**, permitindo sua conclusão técnica normal;
- c) **D+30:** rescisão automática de pleno direito, nos termos da Cláusula 5.

4.2 O Clube poderá regularizar o débito a qualquer momento entre D+0 e D+30, restaurando o acesso pleno imediatamente após a confirmação do pagamento.

4.3 O Clube declara ciência de que o modo consulta por inadimplência afeta igualmente os acessos vinculados ao seu ambiente, assumindo a responsabilidade de informar seus treinadores e atletas.

4.4 A Plataforma não se responsabiliza por prejuízos decorrentes da suspensão do acesso em razão de inadimplência do Clube, **ressalvadas falhas de faturamento ou baixa bancária comprovadamente imputáveis ao próprio sistema da Plataforma**.

## Cláusula 5 — Rescisão

5.1 Este Contrato poderá ser rescindido nas seguintes hipóteses:
- a) **Por inadimplência:** automaticamente, de pleno direito, em D+30 contado do vencimento não pago, independentemente de notificação judicial ou extrajudicial;
- b) **Por iniciativa do Clube:** a qualquer tempo, mediante solicitação formal registrada na Plataforma (painel do Clube) ou pelo canal de suporte oficial (`suporte@omni-sistemas.com`). **A solicitação interrompe renovações futuras na data do pedido**, não gerando nova cobrança de ciclo subsequente; a confirmação formal pela Plataforma ocorre em até 5 (cinco) dias úteis;
- c) **Por iniciativa da Plataforma:** em caso de descumprimento grave das obrigações previstas neste Contrato, especialmente nas Cláusulas 8 e 9, com notificação prévia de 15 (quinze) dias, salvo nas hipóteses de violação grave envolvendo dados de menores ou segurança, em que a rescisão é imediata;
- d) **Por mútuo acordo:** a qualquer tempo, mediante comunicação escrita entre as partes.

5.2 A rescisão por qualquer motivo não exime o Clube do pagamento dos valores devidos proporcionalmente até a data da rescisão.

5.3 Após a rescisão, o Clube terá 30 (trinta) dias para solicitar a exportação gratuita de seus dados, nos termos da Cláusula 7.

## Cláusula 6 — Multa Rescisória (B2B)

6.1 Em caso de rescisão antecipada de plano anual por iniciativa imotivada do Clube, antes do término do período contratado, será devida multa rescisória de **20% (vinte por cento)** sobre o valor das mensalidades vincendas até o término do período.

6.2 A multa prevista no item 6.1 **não se aplica** nas seguintes hipóteses:
- a) rescisão motivada por reajuste de valores nos termos da Cláusula 3.3;
- b) rescisão por **descumprimento reiterado do SLA** previsto na Cláusula 10, devidamente notificado e não sanado;
- c) rescisão por **culpa exclusiva da Contratada** (descumprimento material não saneado em 15 dias após notificação formal) ou por discordância de alteração contratual substancial (Cláusula 13.3);
- d) rescisão por mútuo acordo.

6.3 A reativação do acesso após rescisão por inadimplência, dentro da janela de **D+30 a D+60**, está condicionada ao pagamento integral do débito em aberto acrescido de **multa de reativação de 10% (dez por cento)** sobre o valor inadimplido.

6.4 Após D+60 sem regularização, a conta torna-se inativa e aplicam-se os prazos da Cláusula 7. Enquanto não houver anonimização/exclusão ao término da retenção, o Clube poderá solicitar reativação junto ao suporte (`suporte@omni-sistemas.com`), mediante regularização ou contratação de novo plano vigente.

## Cláusula 7 — Dados após Rescisão e Retenção

7.1 **Exportação Comercial Gratuita (até 30 dias):** após a rescisão por qualquer motivo, o Clube poderá solicitar a exportação comercial de seus dados (histórico de partidas, atletas e treinadores vinculados) em formato aberto, mediante solicitação formal ao suporte (`suporte@omni-sistemas.com`). Pedidos recebidos em até 30 (trinta) dias contados da rescisão serão atendidos gratuitamente.

7.2 **Taxa Comercial de Recuperação (após 30 dias):** após o prazo do item 7.1, a extração comercial de dados em lote pelo Clube estará sujeita a análise técnica e taxa operacional de **R$ 150,00 (cento e cinquenta reais)** por extração. **Esta taxa não se aplica nem restringe o exercício gratuito dos direitos dos titulares de dados previstos no Art. 18 da LGPD.**

7.3 **Retenção Harmonizada:**
- a) **Dados civis de contas encerradas:** anonimizados irreversivelmente em até **30 (trinta) dias** (com descarte das notas de áudio vinculadas, sem retenção perpétua de voz);
- b) **Histórico técnico de partidas:** mantido de forma **permanente e anonimizada** (sem dados civis nem voz), preservando a integridade desportiva de adversários;
- c) **Registros probatórios de aceite, tutela, consentimento e `AuditLog`:** mantidos por **5 (cinco) anos** (arts. 27 do CDC e 206, § 5º, I do Código Civil); para dados probatórios de menores, o prazo de **5 (cinco) anos** conta da maioridade (18 anos) ou do encerramento do vínculo, **sem implicar exclusão de conta emancipada ativa**;
- d) **Dados fiscais e de faturamento:** mantidos por **5 (cinco) anos** (obrigação fiscal/CTN);
- e) **Logs de acesso à aplicação:** mínimo de **6 (seis) meses** (art. 15 do Marco Civil da Internet).

7.4 **Eliminação e Anonimização:** ao término dos prazos aplicáveis, os dados pessoais identificáveis serão excluídos ou anonimizados de forma definitiva e irreversível (art. 16 da LGPD). Estatísticas agregadas e irreversivelmente anonimizadas ($N \ge 10$) poderão ser mantidas por prazo indeterminado.

## Cláusula 8 — Papéis LGPD e Obrigações do Clube

8.1 O Clube é o **Controlador** dos dados pessoais dos treinadores e atletas vinculados ao seu ambiente institucional, nos termos da Lei nº 13.709/2018 (LGPD), cabendo-lhe:
- a) definir e sustentar a base legal adequada (execução de contrato, obrigação legal, legítimo interesse ou consentimento, conforme aplicável) para o tratamento de dados de treinadores e atletas adultos;
- b) garantir que os treinadores vinculados cumpram as obrigações previstas no [Termo de Uso da Plataforma](TERMOS_DE_USO.md);
- c) cumprir integralmente o fluxo de validação e consentimento de atletas menores de 18 anos (Cláusula 9);
- d) manter os dados dos usuários vinculados atualizados e revogar de imediato acessos de profissionais desvinculados;
- e) repassar prontamente à Plataforma eventuais requisições de titulares (Art. 18 da LGPD).

8.2 A **BE SMART LTDA (RKT)** atua como **Operadora** dos dados tratados sob instruções do Clube, conforme detalhado no **Anexo I — Adendo de Tratamento de Dados (DPA — LGPD)**, e como **Controladora Autônoma** exclusivamente para gestão de contas de acesso, faturamento, segurança/auditoria (`AuditLog`) e estatísticas agregadas/anonimizadas ($N \ge 10$).

8.3 **Responsabilidade e Direito de Regresso:** O Clube responde civil e administrativamente por danos causados a treinadores, atletas e terceiros decorrentes de inserção de dados ilegítimos, falsos ou uso indevido da Plataforma, assegurado à Contratada **direito de regresso** nas hipóteses comprovadas de culpa ou dolo do Clube.

8.4 O Clube declara ciência de que a Plataforma registra aceites, consentimentos e autorizações em sistema auditável (`TermsAcceptance`, `ConsentEvent`, `AuditLog`) para fins de prova jurídica.

8.5 **Desvínculo Bilateral, Atletas Encerrados, Camada 1 e Isolamento Multi-CT:**
- a) O desligamento de atletas e treinadores observa o fluxo bilateral de desvínculo (`ClubUnlinkRequest`) e preserva os ex-atletas na aba somente leitura **Atletas encerrados**, com mascaramento LGPD dos dados sensíveis;
- b) Treinadores e atletas convidados pelo Clube devem concluir obrigatoriamente o **Aceite Legal Camada 1** no primeiro acesso, aplicando-se política de **sessão única ativa entre dispositivos** (`sessionVersion`);
- c) Em partidas externas não-privadas envolvendo atletas do Clube, o Gestor pode acompanhar em modo `Ao vivo` (preservando pseudonimização ECA `Atleta #XXXXXX` de adversários menores), sendo vedada a edição ou exclusão de partidas de terceiros (`isClubOwned`). Partidas `PRIVATE` de terceiros permanecem estritamente isoladas.

## Cláusula 9 — Proteção de Dados de Atletas Menores (ECA Digital)

9.1 O cadastro de atletas menores de 18 anos observa o **ECA Digital (Lei nº 15.211/2025)**, o Art. 14 da LGPD e a [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md). O convite ao responsável legal (`GuardianInvite`) tem validade de **7 (sete) dias** (ficando o menor impedido de disputar novas partidas até a validação); sem validação em até **30 (trinta) dias**, os dados pré-cadastrais são anonimizados ou expurgados.

9.2 O Clube atesta a conferência presencial de documento oficial no cadastramento institucional de menores e garante a veracidade do contato do responsável legal, sob pena das sanções da LGPD, do ECA (Lei nº 8.069/1990) e do ECA Digital.

9.3 A transmissão de partidas com menores (`BROADCAST`), inclusão em pool estatístico (`STATS`, $N \ge 10$) e visibilidade no Pool Público (`POOL_VISIBILITY`) dependem de autorização prévia, granular e destacada do responsável legal no [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md). Espectadores, links públicos e anotadores fora do grupo da partida visualizam exclusivamente o pseudônimo **`Atleta #XXXXXX`**. A revogação tem efeito imediato para novos jogos/compartilhamentos e, **em partidas `IN_PROGRESS`, ocorre somente após o término da partida**.

9.4 O descumprimento grave desta cláusula enseja a rescisão imediata deste Contrato pela Plataforma, **sem direito a reembolso do saldo vincendo do período corrente** (ressalvado o eventual acerto proporcional de serviços não prestados fora de culpa do Clube), sem prejuízo das penalidades legais aplicáveis.

## Cláusula 10 — SLA e Disponibilidade

10.1 **Meta de Disponibilidade Mensal:** A Plataforma compromete-se com disponibilidade mensal de **99,00%** da aplicação web principal, medida em minutos ao longo do mês-calendário, excluídos os períodos descritos nos itens 10.2 e 10.3.

10.2 **Manutenções Programadas:** Serão comunicadas ao Clube com antecedência mínima de **48 (quarenta e oito) horas** mediante aviso na Plataforma (e/ou por e-mail quando habilitado).

10.3 **Exclusões:** Não entram no cálculo de indisponibilidade eventos de caso fortuito ou força maior, falhas de infraestrutura exclusiva de terceiros críticos (**Vercel Inc., Neon Inc. e Asaas**), indisponibilidade da rede local do Clube ou ataques cibernéticos externos fora do controle razoável da Contratada.

10.4 **Créditos de Serviço (*Service Credits*):** Caso a disponibilidade mensal fique abaixo de 99,00%, o Clube poderá solicitar crédito na fatura seguinte (em até 15 dias após o encerramento do mês afetado), conforme a tabela abaixo (**teto mensal de 20%**):

| Disponibilidade Mensal Aferida | Crédito na Fatura Seguinte |
| :--- | :--- |
| **98,00% a 98,99%** | **5%** da mensalidade proporcional |
| **95,00% a 97,99%** | **10%** da mensalidade proporcional |
| **Abaixo de 95,00%** | **20%** da mensalidade proporcional |

10.5 **Descumprimento Reiterado:** Caracteriza descumprimento reiterado do SLA a disponibilidade mensal inferior a 99,00% em **2 (dois) meses consecutivos** ou em **3 (três) meses alternados dentro de 12 (doze) meses**, hipótese que autoriza o Clube a rescindir este Contrato **sem multa rescisória**, nos termos da Cláusula 6.2, alínea "b".

## Cláusula 11 — Isenção Administrativa

11.1 A Plataforma reserva-se o direito de conceder isenção de cobrança (cortesia) a clubes e academias selecionados, mediante registro formal em **política de isenções em 2 camadas ortogonais** (`BillingExemption`: acesso temporário `ACCESS_GRANT` e/ou desconto financeiro `FEE_DISCOUNT`, sincronizada com o gateway Asaas), a critério administrativo interno.

11.2 A isenção não gera direito adquirido ao Clube beneficiado e poderá ser revogada mediante notificação prévia de 30 (trinta) dias, findos os quais o Clube passará a ser cobrado conforme plano vigente ou poderá rescindir o Contrato sem multa.

11.3 O Clube isento permanece sujeito a todas as demais cláusulas deste Contrato e do Anexo I (DPA).

## Cláusula 12 — Privacidade e Documentos Vinculados

12.1 O presente Contrato é complementado pelos seguintes documentos, incorporados por referência:
- a) [Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md);
- b) [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md);
- c) [Termo de Uso da Plataforma](TERMOS_DE_USO.md);
- d) [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md).

12.2 Em caso de conflito entre este Contrato e os documentos incorporados por referência, prevalece o documento mais específico para a situação em análise (e, em matéria de proteção de dados pessoais, o **Anexo I — DPA** e as Políticas de Privacidade).

12.3 O Clube e a Plataforma comprometem-se a cumprir integralmente a LGPD (Lei nº 13.709/2018) e o ECA Digital (Lei nº 15.211/2025), cada qual no limite de suas responsabilidades como Controlador e Operadora.

## Cláusula 13 — Alterações deste Contrato

13.1 A Plataforma poderá atualizar este Contrato mediante aviso em destaque no painel administrativo (e/ou por e-mail quando habilitado) com antecedência mínima de **15 (quinze) dias** antes da entrada em vigor.

13.2 **Re-aceite Expresso em Alterações Substanciais:** Alterações substanciais que afetem preços, responsabilidades, SLA, bases legais ou direitos de titulares **exigirão novo aceite expresso** do representante legal do Clube antes da continuidade do uso — vedado aceite tácito.

13.3 Caso o Clube não concorde com as alterações, poderá rescindir o Contrato **sem multa rescisória**, independentemente da modalidade do plano contratado.

## Cláusula 14 — Foro

14.1 Fica eleito o foro da **Comarca de Curitiba, Estado do Paraná**, para dirimir quaisquer litígios decorrentes deste Contrato, com renúncia expressa a qualquer outro, por mais privilegiado que seja.

---

## Anexo I — Adendo de Tratamento de Dados (DPA — LGPD)

Este Adendo integra o Contrato A.1 e disciplina o tratamento de dados pessoais realizado pela **BE SMART LTDA** (*Omni Sistemas*), na qualidade de **Operadora**, em nome do **Clube/Academia**, na qualidade de **Controlador**, nos termos dos arts. 37 a 42 da Lei nº 13.709/2018 (LGPD).

### I.1 Objeto, Duração e Instruções Documentadas
- A Operadora tratará dados pessoais exclusivamente para execução dos serviços contratados na Cláusula 1, seguindo as instruções documentadas do Controlador consubstanciadas neste Contrato, no [Termo de Uso](TERMOS_DE_USO.md) e nas configurações realizadas pelo Clube na Plataforma.
- A duração do tratamento acompanha a vigência do Contrato A.1, acrescida dos prazos legais e probatórios da Cláusula 7.3.

### I.2 Medidas Técnicas e Organizacionais de Segurança
A Operadora compromete-se a manter medidas proporcionais de segurança, incluindo:
- Identificadores internos opacos (`cuid()`), minimização do CPF (hash HMAC-SHA256) e senhas em hash irreversível de alta entropia;
- Isolamento lógico *multi-tenant* entre ambientes de diferentes CTs;
- Controle de acesso baseado em funções (RBAC) e trilha de auditoria (`AuditLog`, `ConsentEvent`, `SupportAccessRequest`);
- Criptografia em trânsito (TLS), rate limiting contra força bruta (limites contra rajadas por IP, bloqueio temporário por excesso de falhas com contagem regressiva e limitação de tentativas na troca de senha) e invalidação remota de sessões (`sessionVersion`);
- Pseudonimização obrigatória de atletas menores como `Atleta #XXXXXX` em transmissões externas.

### I.3 Subprocessadores Autorizados
O Controlador autoriza a contratação dos seguintes subprocessadores essenciais:
- **Vercel Inc.:** hospedagem e execução da aplicação web;
- **Neon Inc.:** banco de dados PostgreSQL gerenciado na região de São Paulo/Brasil (dados estruturados e notas de áudio binárias);
- **Asaas Gestão Financeira Instituição de Pagamento S.A.:** processamento de cobranças e faturas.

Novos subprocessadores relevantes serão comunicados previamente mediante aviso na Plataforma (e/ou por e-mail quando habilitado), com garantia de obrigações de proteção de dados equivalentes e cláusulas-padrão contratuais para eventuais transferências internacionais (Res. CD/ANPD nº 19/2024).

### I.4 Notificação de Incidentes de Segurança
Em caso de incidente de segurança envolvendo dados pessoais sob custódia do Controlador que possa acarretar risco ou dano relevante, a Operadora:
- Notificará o Controlador em até **48 (quarenta e oito) horas** contadas da ciência confirmada do evento, fornecendo informações iniciais suficientes para que o Controlador avalie e cumpra o prazo regulamentar de **3 (três) dias úteis** perante a ANPD e os titulares (**Resolução CD/ANPD nº 15/2024**);
- Apoiará tecnicamente a apuração e eventual envio de informações complementares no prazo de até **20 (vinte) dias úteis**;
- Manterá registro interno do incidente por no mínimo **5 (cinco) anos** (art. 10, Res. 15/2024).

### I.5 Cooperação em Direitos dos Titulares (Art. 18 LGPD)
A Operadora prestará auxílio técnico razoável ao Controlador para atendimento tempestivo e gratuito de solicitações de acesso, correção, anonimização, portabilidade, revogação de consentimento e exclusão pontual de notas de áudio (`clearAudioNote`).

### I.6 Devolução e Descarte ao Término do Contrato
Encerrado o Contrato, a Operadora observará o fluxo de exportação, anonimização em até 30 dias (incluindo descarte de notas de áudio), preservação de histórico técnico anonimizado e guarda probatória/fiscal da Cláusula 7.3.

### I.7 Canal de Contato do Encarregado (DPO)
- **Suporte e Encarregado (DPO):** **suporte@omni-sistemas.com** (*Omni Sistemas* é o nome fantasia da *BE SMART LTDA*).

---

## Aceite Digital Qualificado

Ao clicar em "Li e aceito os termos", o representante legal do Clube declara:
- ter lido e compreendido integralmente este Contrato e seu **Anexo I — DPA**;
- ter lido e compreendido os documentos vinculados ([Política de Privacidade Geral](POLITICA_DE_PRIVACIDADE.md), [Política de Privacidade para Menores](POLITICA_DE_PRIVACIDADE_MENORES.md), [Termo de Uso](TERMOS_DE_USO.md) e [Termo de Consentimento do Responsável Legal](TERMO_DE_CONSENTIMENTO_RESPONSAVEL.md));
- possuir plenos poderes para vincular a pessoa jurídica representada (contrato social, estatuto, ata ou procuração vigente);
- estar ciente das obrigações de Controlador e de proteção de menores (Cláusulas 8 e 9);
- estar ciente das condições de billing, inadimplência (sem congelamento de partidas `IN_PROGRESS`), SLA, créditos de serviço e rescisão (Cláusulas 2 a 6 e 10);
- que todas as informações fornecidas são verdadeiras e atualizadas.

Aceite registrado com identificador opaco do representante, versão (`2.2`), hash SHA-256 do conteúdo (`contentHash`), IP ofuscado e timestamp UTC pelo sistema da Plataforma RKT, nos termos do **art. 10, § 2º, da MP nº 2.200-2/2001**, da **Lei nº 14.063/2020** e do **art. 107 do Código Civil**.

---

## Histórico de Alterações

- **Versão 2.2 (31/12/2026 — pendente de revisão jurídica formal e sincronização em `src/core/legal/`):** Atualização para refletir implementações em produção até `HEAD a7d58a3b`: degustação de 30 dias com banner persistente e política de isenções em 2 camadas (`ACCESS_GRANT` / `FEE_DISCOUNT`) sincronizada com Asaas; fluxo bilateral de desvínculo (`ClubUnlinkRequest`) e aba somente leitura *Atletas encerrados* com mascaramento LGPD; sessão única ativa (`sessionVersion`) e Aceite Legal Camada 1 para convidados; e isolamento multi-CT em partidas externas não-privadas (visualização `Ao vivo` com pseudonimização ECA de adversários menores e bloqueio de edição/exclusão em partidas de terceiros).
- **Nota de esclarecimento (24/12/2026):** Alinhada a descrição qualitativa dos controles de rate limiting contra força bruta no Anexo I (`I.2`).
- **Versão 2.1 (19/12/2026):** Preenchimento completo de **BE SMART LTDA** (*Omni Sistemas*), CNPJ `55.405.487/0001-84` e endereço (`CEP 80610-265`); inclusão do **Anexo I — Adendo de Tratamento de Dados (DPA — LGPD)**; correção da fundamentação eletrônica (MP nº 2.200-2/2001 e Lei nº 14.063/2020 em vez de art. 10 MCI); D+5 sem congelar partidas `IN_PROGRESS` e ressalva de falha de faturamento em 4.4; efeito do cancelamento em 5.1.b na data do pedido; inclusão de culpa exclusiva da Contratada em 6.2; isenção expressa do art. 18 LGPD na taxa de R$ 150,00 (7.2); retenção harmonizada sem citação a suspensão prescricional de menores de 16 anos; prazo de menores unificado em 7/30 dias (em vez de 72h) + ECA Digital + `POOL_VISIBILITY` + revogação pós-partida `IN_PROGRESS`; SLA 99% com créditos (5%/10%/20%) e definição de descumprimento reiterado; substituição de referências `4.1–4.4` por links `.md`; re-aceite expresso para alterações substanciais.
- **Versão 1.0:** Versão inicial comercial.

*Versão 2.2 — 31/12/2026 · BE SMART LTDA (Omni Sistemas) — Plataforma RKT — Curitiba/PR*


---

### Adendo — Pós-Degustação B2B (v2.2 — pendente de revisão jurídica formal)

Encerrado o período de degustação de **30 dias** sem contratação de plano ativo, aplicam-se **avisos in-app** (D+0, D+15, D+23 e D+29): **D+0 a D+30** em modo consulta (**sem congelar `IN_PROGRESS`**, com exportação comercial e LGPD gratuitas); **D+30 a D+60** carência fria (reativação mediante assinatura; taxa comercial de R$ 150,00 aplica-se somente a extração comercial em lote pós-30d, nunca a direitos do Art. 18 LGPD); **após D+60 (+ até 30d técnicos)** anonimização irreversível dos dados civis e **descarte das notas de áudio**, preservando histórico técnico anonimizado, logs Marco Civil (6 meses) e `AuditLog`/aceites (5 anos; menores: 5 anos pós-maioridade).
